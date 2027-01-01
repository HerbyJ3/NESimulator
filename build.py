import base64
g='/home/claude/game/src/';n='/home/claude/dl/node_modules/'
r=lambda p:open(p,encoding='utf8').read()
f=lambda p:base64.b64encode(open(n+'@fontsource/'+p,'rb').read()).decode()
faces=''.join('@font-face{font-family:"%s";font-weight:%s;src:url(data:font/woff2;base64,%s) format("woff2")}\n'%(a,w,f(p)) for a,w,p in [
('Barlow','400 500','barlow/files/barlow-latin-500-normal.woff2'),('Barlow','600 800','barlow/files/barlow-latin-700-normal.woff2'),
('Barlow SC','400 800','barlow-semi-condensed/files/barlow-semi-condensed-latin-600-normal.woff2'),('JetBrains Mono','400','jetbrains-mono/files/jetbrains-mono-latin-400-normal.woff2')])
three=r('/home/claude/game/vendor/three.r188.min.js');assert '</script' not in three
h=f'''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><title>Link Light</title>
<meta name="claude:search" content="A playable 3D browser game about being a network engineer. The player starts at a main menu with profiles, then a desk with two monitors showing email and tickets. It is scored in points toward engineer levels, then walks out to fix faults: testing wall jacks, punching down keystone jacks, tracing cables and typing switch console commands on a laptop. Email alerts, generator tests and vendor visits come in through the day. In the Rack and Stack mini game the player mounts and cables a 24-port switch and UPS. Networking troubleshooting simulator.">
<meta name="linklight:feedback" content="/api/feedback">
<meta name="viewport" content="width=device-width,initial-scale=1">
<style>
{r(g+'style.css')}</style>
<style>{faces}</style></head><body>
{r(g+'body.html')}<!-- three.js r188 with its post-processing add-ons, MIT licence, bundled unmodified. The game's own code follows it. -->
<script>{three}</script>
<script>
{r(g+'logic.js')}</script>
<script>
{r(g+'world.js')}</script>
<script>
{r(g+'gfx.js')}</script>
<script>
{r(g+'ui.js')}</script>
<script>
{r(g+'office.js')}</script>
<script>
{r(g+'tower.js')}</script>
<script>
{r(g+'rackstack.js')}</script>
<script>
{r(g+'keystone.js')}</script>
<script>
{r(g+'desk.js')}</script>
<script>
{r(g+'menu.js')}</script>
<script>
{r(g+'feedback.js')}</script>
</body></html>'''
open('/home/claude/game/index.html','w',encoding='utf8').write(h);print(len(h)//1024,'KB')
