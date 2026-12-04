#!/usr/bin/env python3
"""Prepare dist/, uploads/ and manifest.json in a new directory for frontend-cloud.

    python3 tools/package_frontend_cloud.py .deploy/petalwake-v1
"""
import argparse
import gzip
import hashlib
import json
import shutil
import subprocess
import tempfile
from pathlib import Path
from urllib.parse import quote

ROOT = Path(__file__).resolve().parents[1]
RUNTIME = ("index.html", "src", "assets", "vendor", "LICENSE")
RESOLVER = "src/core/asset-url.js"
EXTERNAL = (
    "assets/town/larkhaven.bin", "assets/town/cairnwick.bin", "assets/town/fields.bin",
    "assets/terrain/height.u16", "assets/models/rider.glb", "assets/models/rider_stand.glb",
    "assets/terrain/light.png",
)


def sha256(path):
    digest = hashlib.sha256()
    with path.open("rb") as source:
        for chunk in iter(lambda: source.read(1024 * 1024), b""):
            digest.update(chunk)
    return digest.hexdigest()


def prepare_upload(path, output, endpoint, project):
    source = ROOT / path
    if source.is_symlink() or not source.is_file():
        raise ValueError(f"expected a regular file: {path}")
    packed = source.suffix in (".u16", ".bin")
    target = output / "uploads" / (source.name + (".gz" if packed else ""))
    if packed:
        with source.open("rb") as inp, target.open("xb") as out:
            with gzip.GzipFile(filename="", mode="wb", fileobj=out, mtime=0, compresslevel=6) as zipped:
                shutil.copyfileobj(inp, zipped)
    else:
        shutil.copyfile(source, target)
    digest = sha256(source)
    file_id = digest[:32]
    if target.stat().st_size > 30_000_000:
        raise ValueError(f"{path} exceeds the storage upload limit")
    return {
        "path": path, "id": file_id, "sha256": digest, "bytes": source.stat().st_size,
        "url": f"{endpoint}/{file_id}/view?project={quote(project, safe='')}",
        "upload": target.relative_to(output).as_posix(), "uploadBytes": target.stat().st_size,
        "uploadSha256": sha256(target) if packed else digest, "gzip": packed,
    }


def build(output, project, bucket):
    (output / "uploads").mkdir()
    dist = output / "dist"
    endpoint = f"/v1/storage/buckets/{quote(bucket, safe='')}/files"
    files = [prepare_upload(path, output, endpoint, project) for path in EXTERNAL]
    listing = subprocess.check_output(["git", "ls-files", "-z", "--", *RUNTIME], cwd=ROOT)
    paths = set(listing.decode().rstrip("\0").split("\0"))
    if not set(EXTERNAL).issubset(paths):
        raise ValueError("expected storage assets are missing from the tracked game files")
    for path in sorted(paths - set(EXTERNAL) - {RESOLVER}):
        source = ROOT / path
        if source.is_symlink() or not source.is_file():
            raise ValueError(f"expected a regular file: {path}")
        target = dist / path
        target.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(source, target)

    table = [["./" + f["path"], {key: f[key] for key in ("url", "bytes", "gzip")}] for f in files]
    template = (ROOT / RESOLVER).read_text(encoding="utf-8")
    marker = "const storedAssets = new Map();"
    if template.count(marker) != 1:
        raise ValueError(f"missing storage table in {RESOLVER}")
    replacement = f"const storedAssets = new Map({json.dumps(table, indent=2)});"
    (dist / RESOLVER).write_text(template.replace(marker, replacement), encoding="utf-8")
    size = sum(path.stat().st_size for path in dist.rglob("*") if path.is_file())
    manifest = {"project": project, "bucket": bucket, "distBytes": size, "files": files}
    report = json.dumps(manifest, indent=2)
    (output / "manifest.json").write_text(report + "\n", encoding="utf-8")
    return report


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path, help="new directory for the three outputs")
    parser.add_argument("--project", default="petalwakeassets")
    parser.add_argument("--bucket", default="gameassets")
    args = parser.parse_args()
    if args.output.exists() or args.output.is_symlink():
        parser.error("output already exists; choose a new directory")
    output = args.output.resolve()
    output.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=output.parent) as temp:
        stage = Path(temp) / "package"
        stage.mkdir()
        report = build(stage, args.project, args.bucket)
        stage.rename(output)
    print(report)


if __name__ == "__main__":
    main()
