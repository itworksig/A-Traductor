"""Validate release archives without installing build-time dependencies."""
from pathlib import Path
import json, re, struct, zipfile

root = Path(__file__).resolve().parent.parent
version = json.loads((root / 'package.json').read_text())['version']
for browser in ('Chromium', 'Firefox'):
    path = root / 'build' / f'A-Traductor_{version}_{browser}.zip'
    with zipfile.ZipFile(path) as archive:
        assert archive.testzip() is None, 'Corrupt archive'
        names = set(archive.namelist())
        manifest = json.loads(archive.read('manifest.json'))
        assert manifest['version'] == version
        assert manifest['manifest_version'] == 3
        assert 'chrome_manifest.json' not in names
        assert 'firefox_manifest.json' not in names
        scripts = [s.lstrip('/') for group in manifest['content_scripts'] for s in group['js']]
        background = manifest['background']
        scripts += ([background['service_worker'].lstrip('/')] if browser == 'Chromium'
                    else [s.lstrip('/') for s in background['scripts']])
        for script in scripts:
            assert script in names, f'Missing script: {script}'
        for size in (16, 32, 64, 128):
            png = archive.read(f'icons/icon-{size}.png')
            assert png[:8] == b'\x89PNG\r\n\x1a\n'
            assert struct.unpack('>II', png[16:24]) == (size, size)
            assert png == (root / f'src/icons/icon-{size}.png').read_bytes()
        for name in names:
            if name.endswith('.html'):
                html = archive.read(name).decode()
                for ref in re.findall(r'(?:src|href)="([^"#?]+\.(?:js|css))"', html):
                    target = ref.lstrip('/') if ref.startswith('/') else str(Path(name).parent / ref)
                    assert target in names, f'{name}: missing {target}'
    print(f'{path.name}: manifest, assets, references and CRC passed')
assert (root / 'build' / f'A-Traductor_{version}_Firefox-unsigned.xpi').read_bytes() == (root / 'build' / f'A-Traductor_{version}_Firefox.zip').read_bytes()
print('Unsigned XPI matches the validated Firefox archive')
