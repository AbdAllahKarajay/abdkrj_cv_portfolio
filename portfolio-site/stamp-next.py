# Adds ?v=<content hash> to /next's own CSS and JS links so browsers fetch new versions after each change.
import hashlib, re, pathlib
d = pathlib.Path(__file__).parent / 'dist' / 'next'
html = (d / 'index.html').read_text(encoding='utf-8')
for name in ['next.css', 'page.js', 'stack3d.js']:
    v = hashlib.sha1((d / name).read_bytes()).hexdigest()[:8]
    html, n = re.subn(r'(["\'])' + re.escape(name) + r'(\?v=[0-9a-f]+)?\1', r'\g<1>' + name + '?v=' + v + r'\g<1>', html)
    assert n >= 1, name
    print(name, v, n)
(d / 'index.html').write_text(html, encoding='utf-8')
