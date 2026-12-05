from pathlib import Path

p = Path("v30/index.html")
s = p.read_text(encoding="utf-8")


def rep(old, new, count=1):
    global s
    if old not in s:
        print("MISSING:", old[:70])
    else:
        s = s.replace(old, new, count)


# case overlay after body
rep('<body>\n', '''<body>

<!-- case study panel -->
<div class="case-overlay" id="case-overlay" role="dialog" aria-modal="true" aria-label="Case study" hidden>
  <div class="case-body" id="case-body"></div>
</div>

<!-- section progress rail -->
<div class="section-progress" id="section-progress" aria-hidden="true">
  <span class="sp-fill" id="sp-fill"></span>
  <span class="sp-name" id="sp-name"></span>
</div>
''')

# handwriting plate in about section, after the about grid
rep('''        <div class="about-side reveal-right">
          <div><span>BASE</span><b>Pune, India · IST</b></div>
          <div><span>CURRENT</span><b>ML intern @ Cubeage</b></div>
          <div><span>OPEN TO</span><b>Remote · collaboration</b></div>
        </div>
      </div>''', '''        <div class="about-side reveal-right">
          <div><span>BASE</span><b>Pune, India · IST</b></div>
          <div><span>CURRENT</span><b>ML intern @ Cubeage</b></div>
          <div><span>OPEN TO</span><b>Remote · collaboration</b></div>
        </div>
      </div>
      <!-- field note: the personal, handwritten side -->
      <div class="field-note reveal-up" aria-label="A field note about why I build">
        <span class="fn-pin" aria-hidden="true"></span>
        <span class="fn-label">FIELD NOTE / 001</span>
        <p>still convinced the interesting part<br/>is what happens <em>after</em> the model.</p>
        <span class="fn-sign">— prasad, pune</span>
        <span class="fn-ring" aria-hidden="true"></span>
      </div>''')

# interactive demo inside docusense figure, before its fig-cap
rep('''          <p>Documents in, structure out.</p>
          <p class="fig-cap">Fig. 02 — A document becoming structured data</p>''', '''          <p>Documents in, structure out.</p>
          <div class="demo">
            <textarea id="ds-input" rows="3" placeholder="Paste a clause or agreement here…"></textarea>
            <button id="ds-extract" type="button">EXTRACT →</button>
            <pre id="ds-output" class="demo-out">// output appears here</pre>
          </div>
          <p class="fig-cap">Fig. 02 — A document becoming structured data</p>''')

# interactive demo inside classifier figure
rep('''          <p>Four types, no fine-tuning. The diagonal matters.</p>
          <p class="fig-cap">Fig. 05 — Four-class confusion matrix</p>''', '''          <p>Four types, no fine-tuning. The diagonal matters.</p>
          <div class="demo">
            <input id="cl-input" type="text" value="contract, notice, invoice, identity record" placeholder="comma-separated labels" />
            <button id="cl-run" type="button">SCORE →</button>
            <div id="cl-output" class="demo-out cl-out"><span class="cl-muted">// scores appear here</span></div>
          </div>
          <p class="fig-cap">Fig. 05 — Four-class confusion matrix</p>''')

# footer: availability + location + CTA
rep('''<footer>
  <div class="wrap foot">
    <span>Made in Pune, with too much coffee and a healthy distrust of accuracy scores. · Last revised November 2026</span>
    <div><a href="#work">↑ top</a><a href="/v28/">previous version</a></div>
  </div>
</footer>''', '''<footer>
  <div class="wrap foot">
    <div class="foot-status">
      <span class="foot-availability"><i></i> AVAILABLE FOR REMOTE WORK</span>
      <span class="foot-location">PUNE, IN · 18.51° N, 73.85° E</span>
      <span class="foot-updated">LAST REVISED NOV 2026</span>
    </div>
    <a class="foot-cta" href="mailto:prasadanand412@gmail.com">START A CONVERSATION <span>↗</span></a>
    <div class="foot-links"><a href="#work">↑ top</a><a href="/v28/">previous version</a></div>
  </div>
</footer>''')

p.write_text(s, encoding="utf-8")
print("html done")
