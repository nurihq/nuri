"""Static site builder for nuri.software.

Source (edit these):
  src/websites.html          -> /studio/ (+ /studio/{en,ge,es}/, portfolio, failures)
  src/home.body.html         -> /
  src/enterprise/*.body.html -> /enterprise/, /enterprise/packages/, /enterprise/contact/

Legacy routes (/en, /ge, /es, their /portfolio, /failures) become redirects to /studio/...
Run:  python3 build.py
"""
import os
import re

SITE = 'https://nuri.software'


def read(p):
    with open(p, 'r', encoding='utf-8') as f:
        return f.read()


def write(p, s):
    d = os.path.dirname(p)
    if d:
        os.makedirs(d, exist_ok=True)
    with open(p, 'w', encoding='utf-8') as f:
        f.write(s)


# ───────────────────────── Hub pages (home + consulting) ─────────────────────────
NAV = [('/studio/', 'Studio', 'studio'), ('/enterprise/', 'Enterprise', 'enterprise'),
       ('/enterprise/packages/', 'Packages', 'packages')]


def hub_page(path, title, desc, body, active=None, with_modal=False, body_class='', keywords='', json_ld='', og_image='/img/og-image.png', og_alt='Nuri software and web engineering'):
    classes = body_class.split()
    if 'home-page' in classes:
        links = ''.join(f'<li><a href="{h}">{t}</a></li>' for h, t, _ in NAV[:2])
        contact_cta = ''
    elif 'enterprise-page' in classes:
        # Hidden for now: '<li><a href="#team" onclick="event.preventDefault(); openEntTeam();">Our team</a></li>'
        links = ''
        contact_cta = '<li><a href="#contact" onclick="event.preventDefault(); openEntContact(\'custom\');">Contact us</a></li>'
    elif 'terms-page' in classes:
        links = '<li><a href="/studio/">Studio</a></li>'
        contact_cta = ''
    else:
        links = ''.join(
            f'<li><a href="{h}"{" class=\"active\"" if k == active else ""}>{t}</a></li>' for h, t, k in NAV)
        contact_cta = '<li><a href="/enterprise/#contact" class="nav-cta">Contact</a></li>'
    kw_tag = f'\n    <meta name="keywords" content="{keywords}" />' if keywords else ''
    ld_tag = f'\n    <script type="application/ld+json">\n{json_ld}\n    </script>' if json_ld else ''
    modal = '''
    <div id="successModal" class="modal-overlay hidden">
        <div class="modal-content">
            <button id="closeModal" class="close-btn" aria-label="Close">&times;</button>
            <div style="font-size: 3rem; margin-bottom: 16px;">✨</div>
            <h3 style="font-size: 1.5rem; font-weight: 600; margin-bottom: 8px;">Message Sent!</h3>
            <p style="color: var(--text-muted); margin-bottom: 24px; line-height: 1.5;">Thanks for reaching out! We'll be in touch with you shortly.</p>
            <button class="btn btn-primary" style="width: 100%;" onclick="document.getElementById('successModal').classList.add('hidden')">Continue</button>
        </div>
    </div>''' if with_modal else ''
    url = SITE + path
    og_img_url = SITE + og_image
    return f'''<!DOCTYPE html>
<html lang="en">
<head>
    <script async src="https://www.googletagmanager.com/gtag/js?id=G-W6KYEJ23QR"></script>
    <script>
        window.dataLayer = window.dataLayer || [];
        function gtag() {{ dataLayer.push(arguments); }}
        gtag('js', new Date());
        gtag('config', 'G-W6KYEJ23QR');
    </script>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>{title}</title>
    <meta name="description" content="{desc}" />{kw_tag}
    <link rel="canonical" href="{url}" />
    <meta property="og:site_name" content="Nuri" />
    <meta property="og:type" content="website" />
    <meta property="og:url" content="{url}" />
    <meta property="og:title" content="{title}" />
    <meta property="og:description" content="{desc}" />
    <meta property="og:image" content="{og_img_url}" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:image:alt" content="{og_alt}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:url" content="{url}" />
    <meta name="twitter:title" content="{title}" />
    <meta name="twitter:description" content="{desc}" />
    <meta name="twitter:image" content="{og_img_url}" />{ld_tag}
    <link rel="preload" href="/fonts/big-shoulders-display-800.woff2" as="font" type="font/woff2" crossorigin />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&family=Noto+Sans+JP:wght@300;400;700&display=swap" rel="stylesheet" />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <link rel="icon" type="image/png" href="/favicon.png" />
    <link rel="apple-touch-icon" href="/favicon.png" />
    <link rel="stylesheet" href="/styles.css" />
    <link rel="stylesheet" href="/hub.css" />
</head>
<body class="{body_class}">
    <script>(function(){{var t=localStorage.getItem('theme');if(t==='light'||(!t&&window.matchMedia('(prefers-color-scheme: light)').matches))document.body.classList.add('light-mode');var m={{purple:'',orange:'palette-orange',emerald:'palette-emerald',sapphire:'palette-sapphire',mustard:'palette-mustard'}},q=new URLSearchParams(location.search).get('color');if(q&&q in m){{document.body.classList.remove('palette-orange','palette-emerald','palette-sapphire','palette-mustard');if(m[q])document.body.classList.add(m[q]);}}}})();</script>
    <nav class="nav" id="nav">
        <div class="nav-inner">
            <a href="/" class="nav-logo" aria-label="Nuri home"><span class="logo-en">Nuri</span><span class="logo-jp">ぬり</span></a>
            <button class="nav-toggle" id="navToggle" aria-label="Toggle menu"><span></span><span></span><span></span></button>
            <ul class="nav-links" id="navLinks">
                {links}
                {contact_cta}
                <li class="nav-controls">
                    <button id="themeToggle" class="theme-toggle" aria-label="Toggle dark mode"><span class="theme-icon-light">☀</span><span class="theme-icon-dark">☾</span></button>
                    <div class="lang-dropdown" id="langDropdownContainer">
                        <button id="langToggle" class="lang-btn" aria-label="Select Language" aria-haspopup="listbox" aria-expanded="false"><span id="currentLangFlag">🇺🇸</span></button>
                        <div id="langMenu" class="lang-menu" role="listbox">
                            <div class="lang-search-wrap"><input type="text" id="langSearch" class="lang-search" placeholder="Search language..." autocomplete="off" /></div>
                            <div id="langList" class="lang-list"></div>
                        </div>
                    </div>
                </li>
            </ul>
        </div>
    </nav>
    <main>
{body}
    </main>{modal}
    <footer class="footer">
        <div class="container">
            <div class="footer-inner">
                <div class="footer-brand"><a href="/" class="footer-home"><span class="logo-en">Nuri</span><span class="logo-jp">ぬり</span></a></div>
                <p class="footer-tagline">We paint the web with purpose.</p>
                <div class="footer-links">
                    <a href="/studio/">Studio</a>
                    <a href="/studio/portfolio/">Portfolio</a>
                    <a href="/studio/terms/">Terms</a>
                    <a href="/enterprise/">Enterprise</a>
                </div>
                <p class="footer-copy">© 2026 Nuri. All rights reserved.</p>
            </div>
        </div>
    </footer>
    <script src="/i18n/languages.js"></script>
    <script src="/nuri-core.js?v=3.1"></script>
</body>
</html>
'''


# ───────────────────────── Websites page variants ─────────────────────────
STUDIO_TITLE = 'Nuri Studio | Custom Business Websites for $1/Month (Built in 1 Week)'
TITLE = f'<title>{STUDIO_TITLE}</title>'
PORTFOLIO_TITLE = 'Portfolio | Nuri Studio Live Client Websites & Web Apps'
PORTFOLIO_DESC = 'Explore 8 live websites and interactive web apps built by Nuri Studio, including Honey Boba, Monogenesis, Hiragana, Promises to Creation, Mao Bubble Tea, But First Cacao, Margaliti Collection, and Katakana.'
PORTFOLIO_LD = '''    <script type="application/ld+json">
    {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "CollectionPage",
          "name": "Nuri Studio Portfolio",
          "url": "https://nuri.software/studio/portfolio/",
          "description": "Explore 8 live websites and interactive web apps built by Nuri Studio.",
          "mainEntity": {
            "@type": "ItemList",
            "itemListElement": [
              { "@type": "ListItem", "position": 1, "name": "Honey Boba", "url": "https://nurihq.github.io/honey-boba/" },
              { "@type": "ListItem", "position": 2, "name": "Monogenesis", "url": "https://monogenesis.org/" },
              { "@type": "ListItem", "position": 3, "name": "Hiragana", "url": "https://hiragana.site/" },
              { "@type": "ListItem", "position": 4, "name": "Promises to Creation", "url": "https://promisestocreation.org/" },
              { "@type": "ListItem", "position": 5, "name": "Mao Bubble Tea", "url": "https://nurihq.github.io/mao-bubble-tea/" },
              { "@type": "ListItem", "position": 6, "name": "But First Cacao", "url": "https://nurihq.github.io/but-first-cacao/" },
              { "@type": "ListItem", "position": 7, "name": "Margaliti Collection", "url": "https://nurihq.github.io/margaliti-collection/" },
              { "@type": "ListItem", "position": 8, "name": "Katakana", "url": "https://katakana.site/" }
            ]
          }
        },
        {
          "@type": "BreadcrumbList",
          "itemListElement": [
            { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://nuri.software/" },
            { "@type": "ListItem", "position": 2, "name": "Studio", "item": "https://nuri.software/studio/" },
            { "@type": "ListItem", "position": 3, "name": "Portfolio", "item": "https://nuri.software/studio/portfolio/" }
          ]
        }
      ]
    }
    </script>'''


def set_lang(doc, lang):
    return doc.replace('</head>', f'    <script>window.siteLang = "{lang}";</script>\n</head>')


def set_portfolio_og(doc):
    doc = doc.replace(f'href="{SITE}/studio/"', f'href="{SITE}/studio/portfolio/"', 1)
    doc = doc.replace(f'content="{SITE}/studio/"', f'content="{SITE}/studio/portfolio/"')
    doc = doc.replace(f'content="{SITE}/img/og-studio.png"', f'content="{SITE}/img/og-portfolio.png"')
    doc = doc.replace('content="Nuri Studio $1/month custom websites"', 'content="Nuri Studio live client websites portfolio"')
    doc = doc.replace(TITLE, f'<title>{PORTFOLIO_TITLE}</title>')
    doc = doc.replace(f'content="{STUDIO_TITLE}"', f'content="{PORTFOLIO_TITLE}"')
    doc = re.sub(
        r'(<meta\s+(?:name="description"|property="og:description"|name="twitter:description")\s+content=")[^"]*(")',
        rf'\g<1>{PORTFOLIO_DESC}\g<2>',
        doc
    )
    doc = re.sub(r'\s*<script type="application/ld\+json">.*?</script>', '\n' + PORTFOLIO_LD, doc, count=1, flags=re.DOTALL)
    return doc


def create_portfolio_page(doc):
    doc = set_portfolio_og(doc)
    doc = doc.replace('<body class="studio-page palette-emerald">', '<body class="studio-page portfolio-page palette-orange">')
    doc = doc.replace(
        '<ul class="nav-links" id="navLinks">',
        '<ul class="nav-links" id="navLinks">\n                <li><a href="/studio/">← Back to Studio</a></li>',
        1
    )
    grid_match = re.search(
        r'(<div class="portfolio-grid" id="portfolioGrid">.*?</div>)\s*<button class="carousel-btn carousel-next"',
        doc, re.DOTALL
    )
    grid_html = grid_match.group(1) if grid_match else ''
    # Update CTA inside full portfolio page to openCheckout() directly
    grid_html = grid_html.replace(
        "closePortfolioModal(); openCheckout('portfolio_cta'); nuriTrack('portfolio_cta_click', { surface: 'modal' });",
        "openCheckout('portfolio_page_cta'); nuriTrack('portfolio_cta_click', { surface: 'full_page' });"
    )
    full_main = f'''<main>
        <section class="full-portfolio section">
            <div class="hero-bg"><div class="hero-orb orb-1"></div><div class="hero-orb orb-2"></div></div>
            <div class="container">
                <div class="full-portfolio-head">
                    <span class="hub-kicker">Nuri Studio · Portfolio</span>
                    <h1 class="ent-title"><span class="title-en">Sites we've brought to life</span></h1>
                </div>
                {grid_html}
            </div>
        </section>
    </main>'''
    doc = re.sub(r'<main>.*?</main>', full_main, doc, count=1, flags=re.DOTALL)
    doc = re.sub(r'<!-- Portfolio Modal -->.*?<!-- Contact Modal -->', '<!-- Contact Modal -->', doc, count=1, flags=re.DOTALL)
    return doc


def create_failures_page(doc):
    comments = re.compile(r'<!--\s*(<a [^>]*class="[^"]*portfolio-card[^"]*"[^>]*>.*?</a>)\s*-->', re.DOTALL)
    failed = comments.findall(doc)
    parts = doc.split('<div class="portfolio-grid" id="portfolioGrid">')
    if len(parts) > 1:
        prefix = parts[0] + '<div class="portfolio-grid" id="portfolioGrid">'
        sub = parts[1].split('<button class="carousel-btn carousel-next"')
        suffix = '<button class="carousel-btn carousel-next"' + sub[1]
        doc = prefix + '\n' + '\n'.join(failed) + '\n                    </div>\n                    ' + suffix
    doc = doc.replace(TITLE, '<title>Ghost Route</title>\n    <meta name="robots" content="noindex, nofollow" />')
    doc = doc.replace("Sites we've brought to life.", 'Failed Ghost Route')
    return doc.replace('</body>', '    <script>\n'
                       '      document.addEventListener("DOMContentLoaded", function() {\n'
                       '        if (typeof openPortfolioModal === "function") openPortfolioModal();\n'
                       '      });\n'
                       '    </script>\n</body>')


def redirect(to):
    return (f'<!DOCTYPE html><html><head><meta charset="utf-8"><title>Redirecting…</title>'
            f'<link rel="canonical" href="{SITE}{to}"><meta http-equiv="refresh" content="0; url={to}">'
            f'<script>location.replace("{to}" + location.hash);</script></head>'
            f'<body><a href="{to}">Moved to {to}</a></body></html>\n')


def build():
    # Home + enterprise + terms
    home_ld = '''    {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "Organization",
          "name": "Nuri",
          "alternateName": "Nuri ぬり",
          "url": "https://nuri.software/",
          "logo": "https://nuri.software/favicon.png",
          "image": "https://nuri.software/img/og-image.png",
          "description": "Nuri Studio builds custom business websites in 1 week for $1/month. Nuri Enterprise delivers fixed price Software Engineering as a Service (prototypes, MCP servers, auth proxies, security audits, and Google Tag Manager marketing campaigns)."
        },
        {
          "@type": "WebSite",
          "name": "Nuri",
          "url": "https://nuri.software/"
        }
      ]
    }'''
    ent_ld = '''    {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "ProfessionalService",
          "name": "Nuri Enterprise | Software Engineering as a Service",
          "url": "https://nuri.software/enterprise/",
          "image": "https://nuri.software/img/og-enterprise.png",
          "priceRange": "$$$",
          "description": "Fixed price technical deliverables, available immediately: working prototypes, workflow automation, MCP servers, auth proxies, security audits, full stack MVPs, and data driven marketing campaigns with Google Tag Manager.",
          "makesOffer": [
            { "@type": "Offer", "name": "1-Week Sprint: Working Prototype, Workflow Automation, or Architecture Review (1 week)", "price": "3500", "priceCurrency": "USD" },
            { "@type": "Offer", "name": "2-Week Build: MCP Server, Auth Proxy, Internal Tool, or AI Integration (2 weeks)", "price": "6000", "priceCurrency": "USD" },
            { "@type": "Offer", "name": "1-Month Engagement: Security Audit, Marketing Campaign (GTM), or Full Stack MVP Launch (1 month)", "price": "10000", "priceCurrency": "USD" }
          ]
        },
        {
          "@type": "BreadcrumbList",
          "itemListElement": [
            { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://nuri.software/" },
            { "@type": "ListItem", "position": 2, "name": "Enterprise", "item": "https://nuri.software/enterprise/" }
          ]
        }
      ]
    }'''
    terms_ld = '''    {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "WebPage",
          "name": "Terms & Conditions | Nuri Studio",
          "url": "https://nuri.software/studio/terms/",
          "description": "Full terms and conditions for the Nuri Studio $1/month website plan: 12-month rate lock, cost-plus-$1 infrastructure guarantee, scope of services, exclusions, and cancellation policy."
        },
        {
          "@type": "BreadcrumbList",
          "itemListElement": [
            { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://nuri.software/" },
            { "@type": "ListItem", "position": 2, "name": "Studio", "item": "https://nuri.software/studio/" },
            { "@type": "ListItem", "position": 3, "name": "Terms & Conditions", "item": "https://nuri.software/studio/terms/" }
          ]
        }
      ]
    }'''
    write('index.html', hub_page('/', 'Nuri | Custom Websites ($1/mo) & Fixed Price Software Engineering',
          'Nuri Studio builds and hosts custom business websites in 1 week for $1/month. Nuri Enterprise delivers fixed price software engineering sprints ($3.5k-$10k): prototypes, MCP servers, auth proxies, and security audits. Available immediately.',
          read('src/home.body.html'), body_class='home-page',
          keywords='Nuri, custom business websites, $1 website, Software Engineering as a Service, SEaaS, fixed price software engineering, MCP server, auth proxy, security audit, Google Tag Manager marketing campaign',
          json_ld=home_ld, og_image='/img/og-image.png', og_alt='Nuri Studio $1/month custom websites and Nuri Enterprise Software Engineering as a Service'))
    write('enterprise/index.html', hub_page('/enterprise/', 'Nuri Enterprise | Fixed Price Software Engineering Sprints ($3.5k-$10k)',
          'Fixed price technical deliverables, available immediately: 1-Week Sprint ($3,500) prototypes & automation, 2-Week Build ($6,000) MCP servers & auth proxies, 1-Month Engagement ($10,000) security audits, GTM marketing campaigns & full stack MVPs.',
          read('src/enterprise/index.body.html'), active='enterprise', with_modal=True, body_class='enterprise-page palette-sapphire',
          keywords='Software Engineering as a Service, SEaaS, fixed price software engineering, MCP server development, auth proxy, working prototype, security audit, Google Tag Manager marketing campaign, full stack MVP',
          json_ld=ent_ld, og_image='/img/og-enterprise.png', og_alt='Nuri Enterprise fixed price software engineering sprints from $3,500 to $10,000'))
    write('enterprise/packages/index.html', redirect('/enterprise/'))
    write('enterprise/contact/index.html', redirect('/enterprise/#contact'))

    # Websites (all former routes live under /studio/)
    html = read('src/websites.html')
    write('studio/index.html', html)
    for lang in ('en', 'ge', 'es'):
        doc = set_lang(html, lang)
        write(f'studio/{lang}/index.html', doc)
        write(f'studio/{lang}/portfolio/index.html', create_portfolio_page(doc))
    write('studio/portfolio/index.html', create_portfolio_page(html))
    write('studio/terms/index.html', hub_page('/studio/terms/', 'Terms & Conditions | Nuri Studio ($1/Month Website Plan)',
          'Full terms and conditions for the Nuri Studio $1/month website plan: 12-month rate lock, cost-plus-$1 infrastructure guarantee, scope of services, exclusions, and cancellation policy.',
          read('src/studio-terms.body.html'), body_class='terms-page palette-emerald',
          json_ld=terms_ld, og_image='/img/og-studio.png', og_alt='Nuri Studio terms and conditions for the $1/month website plan'))
    write('studio/failures/index.html', set_lang(create_failures_page(html), 'en'))

    # Legacy routes -> redirects
    for lang in ('en', 'ge', 'es'):
        write(f'{lang}/index.html', redirect(f'/studio/{lang}/'))
        write(f'{lang}/portfolio/index.html', redirect(f'/studio/{lang}/portfolio/'))
    write('failures/index.html', redirect('/studio/failures/'))

    print('Built: /, /studio/*, /enterprise/*, legacy redirects')


if __name__ == '__main__':
    build()
