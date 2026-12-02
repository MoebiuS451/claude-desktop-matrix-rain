# Builds web-version/thinking.html from web-version/index.html: the live web version
# with a test panel for "Claude at work" (the glow while the turn runs, the tool
# call blip, the answer's ripple). The turn is simulated in JavaScript the way
# hooks/rain-shader.ts runs it in its `work` buffer.
# Run after tools/make-web.ps1:  python tools/make-thinking.py
import pathlib
import sys

root = pathlib.Path(__file__).resolve().parent.parent
here = pathlib.Path(__file__).resolve().parent
src = (root / 'web-version' / 'index.html').read_text(encoding='utf-8')


def rep(old, new):
    global src
    n = src.count(old)
    if n != 1:
        sys.exit(f'anchor found {n} times: {old[:70]!r}')
    src = src.replace(old, new)


rep('<title>Desktop Matrix Rain</title>', '<title>Desktop Matrix Rain: Claude at work</title>')
i0 = src.index('const mq = matchMedia(')
i1 = src.index('</script>', i0)
src = src[:i0] + (here / 'thinking-tail.js').read_text(encoding='utf-8') + src[i1:]
rep('<canvas id="c"></canvas>', '<canvas id="c"></canvas>\n' + (here / 'thinking-panel.html').read_text(encoding='utf-8'))
i0 = src.index('<a id="cap"')
i1 = src.index('</script>', i0) + len('</script>')
src = src[:i0] + src[i1:]
(root / 'web-version' / 'thinking.html').write_text(src, encoding='utf-8', newline='\n')
print('web-version/thinking.html', len(src))
