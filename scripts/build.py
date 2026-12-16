#!/usr/bin/env python3
"""Собрать готовый статический сайт в ZIP для загрузки на хостинг."""
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile

ROOT = Path(__file__).resolve().parent.parent
ARCHIVE = ROOT / 'kivi-site.zip'
FILES = ('index.html', 'robots.txt', 'README.md')
DIRECTORIES = ('css', 'js', 'images')


def build():
    files = [ROOT / name for name in FILES]
    for directory in DIRECTORIES:
        files.extend(path for path in (ROOT / directory).rglob('*') if path.is_file())
    with ZipFile(ARCHIVE, 'w', compression=ZIP_DEFLATED, compresslevel=6) as archive:
        for path in sorted(files):
            archive.write(path, path.relative_to(ROOT).as_posix())
    print(f'Создан {ARCHIVE.name}: {len(files)} файлов')


if __name__ == '__main__':
    build()
