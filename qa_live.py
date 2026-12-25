#!/usr/bin/env python3
"""Live-site verification for the CASENED concept store (GitHub Pages or local preview).

    python qa_live.py                     # live GitHub Pages URL
    LIVE_URL=http://localhost:8765/casened-store-demo/ python qa_live.py

Checks asset status codes, runs the full shopping flow at desktop (1440 px) and
mobile (390 px) widths, collects console errors, broken images and horizontal
overflow, and saves the four live screenshots into shots/.
"""
import json
import os
import sys
import urllib.request
from pathlib import Path
from playwright.sync_api import sync_playwright

URL = os.environ.get('LIVE_URL', 'https://eunbino.github.io/casened-store-demo/')
ROOT = Path(__file__).resolve().parent
OUT = ROOT / 'shots'
OUT.mkdir(exist_ok=True)
REPORT_PATH = ROOT / ('qa-local-report.json' if 'localhost' in URL or '127.0.0.1' in URL else 'qa-live-report.json')

report = {'url': URL, 'errors': [], 'failed': [], 'responses': {}, 'checks': {}, 'issues': []}


def check(name, value, expected=True):
    ok = value == expected
    report['checks'][name] = value
    if not ok:
        report['issues'].append(f'{name}: got {value!r}, expected {expected!r}')
    return ok


def fetch_status(path):
    import subprocess
    try:
        out = subprocess.run(
            ['curl', '-sS', '-o', '/dev/null', '-w', '%{http_code}', '--max-time', '30', URL + path],
            capture_output=True, text=True, check=False,
        )
        return int(out.stdout.strip()) if out.stdout.strip().isdigit() else out.stderr.strip() or 'no status'
    except Exception as exc:  # noqa: BLE001
        return str(exc)


def attach_listeners(pg):
    pg.on('pageerror', lambda e: report['errors'].append('pageerror: ' + str(e)))
    pg.on('console', lambda m: report['errors'].append('console: ' + m.text) if m.type == 'error' else None)
    pg.on('requestfailed', lambda r: report['failed'].append(r.url + ' :: ' + str(r.failure)))
    pg.on('response', lambda r: report['failed'].append(f'{r.status} {r.url}') if r.status >= 400 else None)


def scroll_through(pg):
    height = pg.evaluate('document.documentElement.scrollHeight')
    y = 0
    while y < height:
        pg.evaluate('(y) => window.scrollTo(0, y)', y)
        pg.wait_for_timeout(120)
        y += 600
        height = pg.evaluate('document.documentElement.scrollHeight')
    pg.wait_for_timeout(400)


def main():
    # 1. Static assets answer 200
    for path in ['', 'favicon.svg', 'robots.txt', 'sitemap.xml', 'images/hero.webp', 'images/hero-mobile.webp',
                 'images/p-clear-case-iphone16.webp', 'images/p-bundle-galaxys25ultra.webp']:
        report['responses'][path or '(page)'] = fetch_status(path)

    with sync_playwright() as p:
        browser = p.chromium.launch()

        # ───────────────────────────── Desktop 1440 px ─────────────────────────────
        ctx = browser.new_context(viewport={'width': 1440, 'height': 900})
        pg = ctx.new_page()
        attach_listeners(pg)

        resp = pg.goto(URL, wait_until='networkidle')
        check('desktop.main_status', resp.status, 200)
        pg.wait_for_timeout(600)
        check('desktop.title', pg.title().startswith('CASENED'), True)
        check('desktop.h1', pg.inner_text('h1').strip(), 'A perfect fit for every phone.')
        check('desktop.font_inter', pg.evaluate("() => document.fonts.check('16px Inter') && document.fonts.check('700 20px Inter')"))
        check('desktop.body_font_px', pg.evaluate("getComputedStyle(document.body).fontSize"), '16px')
        check('desktop.hero_img_ok', pg.eval_on_selector('#hero-img', 'el => el.complete && el.naturalWidth > 0'))
        check('desktop.announcement_h', round(pg.eval_on_selector('#announcement', 'el => el.getBoundingClientRect().height')), 36)
        check('desktop.hero_cta_h', round(pg.eval_on_selector('#hero-cta', 'el => el.getBoundingClientRect().height')), 48)
        check('desktop.no_hscroll', pg.evaluate('document.documentElement.scrollWidth <= window.innerWidth'))
        pg.screenshot(path=str(OUT / 'live-desktop-hero.png'))

        # announcement dismiss
        pg.click('#announcement button[aria-label="Dismiss announcement"]')
        pg.wait_for_timeout(200)
        check('desktop.announcement_dismissed', pg.query_selector('#announcement') is None)

        # model finder: model select disabled until brand chosen, then filter + remember
        pg.eval_on_selector('#finder', 'el => el.scrollIntoView({block: "center"})')
        pg.wait_for_timeout(400)
        check('desktop.model_select_disabled_initially', pg.is_disabled('#model-select'))
        pg.select_option('#brand-select', 'apple')
        pg.wait_for_timeout(150)
        check('desktop.model_select_enabled', pg.is_enabled('#model-select'))
        check('desktop.brand_option_count', pg.eval_on_selector_all('#model-select option', 'els => els.length'), 8)
        pg.select_option('#model-select', 'iphone-16-pro')
        pg.click('#show-cases-btn')
        pg.wait_for_timeout(1200)
        check('desktop.model_bar', 'Showing cases for iPhone 16 Pro' in pg.inner_text('#model-bar'))
        check('desktop.shop_title', pg.inner_text('#shop-title').strip(), 'iPhone 16 Pro cases & protectors')
        check('desktop.stored_phone', pg.evaluate("localStorage.getItem('casened.phone')"), '"iphone-16-pro"')
        check('desktop.chip_text', 'Your phone: iPhone 16 Pro' in pg.inner_text('#phone-chip').replace('\n', ' '))
        check('desktop.grid_cards', pg.eval_on_selector_all('#product-grid .product-card', 'els => els.length'), 11)
        check('desktop.grid_columns', pg.evaluate("getComputedStyle(document.getElementById('product-grid')).gridTemplateColumns.split(' ').length"), 4)
        check('desktop.card_ratio', round(pg.eval_on_selector('#product-grid .product-card img', 'el => el.getBoundingClientRect().width / el.getBoundingClientRect().height'), 2), 0.8)
        # header sticky behaviour: hidden on scroll down, visible on scroll up
        pg.evaluate('window.scrollBy(0, 500)')
        pg.wait_for_timeout(500)
        check('desktop.header_hides_on_down', pg.eval_on_selector('#site-header', 'el => el.getBoundingClientRect().bottom <= 1'))
        pg.evaluate("document.getElementById('shop').scrollIntoView()")
        pg.wait_for_timeout(300)
        pg.evaluate('window.scrollBy(0, -235)')
        pg.wait_for_timeout(600)
        check('desktop.header_shows_on_up', pg.eval_on_selector('#site-header', 'el => el.getBoundingClientRect().top >= -1'))
        check('desktop.model_bar_visible', pg.eval_on_selector('#model-bar', 'el => { const r = el.getBoundingClientRect(); return r.top >= 100 && r.bottom <= window.innerHeight; }'))
        pg.screenshot(path=str(OUT / 'live-desktop-catalog.png'))

        # category tile → chip filter
        pg.click('#chip-screen-protectors')
        pg.wait_for_timeout(400)
        check('desktop.filter_screen_protectors', pg.eval_on_selector_all('#product-grid .product-card', 'els => els.length'), 2)
        pg.click('#chip-all')
        pg.wait_for_timeout(300)

        # predictive search
        pg.click('#header-search-btn')
        pg.wait_for_timeout(300)
        check('desktop.search_open', pg.query_selector('#search-overlay') is not None)
        pg.fill('#search-input', '16pro')
        pg.wait_for_timeout(250)
        check('desktop.search_16pro_first_model', pg.inner_text('#search-models li:first-child').split('\n')[0].strip(), 'iPhone 16 Pro cases')
        pg.fill('#search-input', 'ip 16 pro')
        pg.wait_for_timeout(250)
        check('desktop.search_ip16pro_first_model', 'iPhone 16 Pro' in pg.inner_text('#search-models li:first-child'))
        pg.fill('#search-input', 's25 ultra')
        pg.wait_for_timeout(250)
        check('desktop.search_s25ultra_first_model', 'Galaxy S25 Ultra' in pg.inner_text('#search-models li:first-child'))
        pg.fill('#search-input', 'screen protector')
        pg.wait_for_timeout(250)
        check('desktop.search_products_hit', pg.eval_on_selector_all('#search-products li', 'els => els.length') > 0)
        pg.fill('#search-input', 'zzzqqq')
        pg.wait_for_timeout(250)
        check('desktop.search_empty_fallback', pg.query_selector('#search-empty') is not None)
        check('desktop.search_empty_bestsellers', pg.eval_on_selector_all('#search-empty ul li', 'els => els.length'), 4)
        pg.fill('#search-input', 'iphnoe 16 pro')
        pg.wait_for_timeout(250)
        check('desktop.search_typo_matches', pg.eval_on_selector_all('#search-models li', 'els => els.length') > 0)
        pg.fill('#search-input', '16pro')
        pg.wait_for_timeout(250)
        pg.screenshot(path=str(OUT / 'live-desktop-search.png'))
        pg.keyboard.press('Escape')
        pg.wait_for_timeout(200)
        check('desktop.search_closed', pg.query_selector('#search-overlay') is None)

        # product detail modal (remembered model preselected)
        pg.eval_on_selector('#shop', 'el => el.scrollIntoView()')
        pg.wait_for_timeout(300)
        first_title = pg.inner_text('#product-grid .product-card:first-child h3').strip()
        pg.click('#product-grid .product-card:first-child h3 button')
        pg.wait_for_timeout(500)
        check('desktop.modal_open', pg.query_selector('#product-modal') is not None)
        check('desktop.modal_title_matches', pg.inner_text('#product-modal-title').strip(), first_title)
        check('desktop.modal_model_prefilled', pg.query_selector('#pd-fits-line') is not None and 'Fits iPhone 16 Pro' in pg.inner_text('#pd-fits-line'))
        check('desktop.modal_accordions', pg.eval_on_selector_all('#product-modal details', 'els => els.length'), 5)
        check('desktop.modal_trust_icons', pg.eval_on_selector_all('#product-modal .grid-cols-2 > div', 'els => els.length') >= 4)
        pg.click('#pd-add-btn')
        pg.wait_for_timeout(500)
        check('desktop.modal_closed_after_add', pg.query_selector('#product-modal') is None)
        check('desktop.cart_open', pg.query_selector('#cart-drawer') is not None)
        check('desktop.cart_lines', pg.eval_on_selector_all('#cart-lines > li', 'els => els.length'), 1)
        check('desktop.cart_line_model', 'Model: iPhone 16 Pro' in pg.inner_text('#cart-lines'))
        check('desktop.cart_count_badge', pg.inner_text('#cart-count').strip(), '1')
        check('desktop.cart_free_ship_prompt', 'free shipping' in pg.inner_text('#cart-drawer').lower())
        pg.screenshot(path=str(OUT / 'live-desktop-bag.png'))

        # qty + and coupon
        pg.click('#cart-lines > li:first-child button[aria-label="Increase quantity"]')
        pg.wait_for_timeout(250)
        check('desktop.cart_qty_2', pg.inner_text('#cart-count').strip(), '2')
        pg.click('#cart-drawer button:has-text("Have a coupon code?")')
        pg.wait_for_timeout(200)
        pg.fill('#coupon-input', 'CASENEW10')
        pg.click('#coupon-form button[type=submit]')
        pg.wait_for_timeout(300)
        check('desktop.coupon_applied', 'CASENEW10 applied' in pg.inner_text('#cart-drawer'))

        # checkout preview
        pg.click('#proceed-checkout')
        pg.wait_for_timeout(400)
        check('desktop.checkout_title', pg.inner_text('#checkout-title').strip(), 'Guest checkout')
        check('desktop.demo_banner', 'Concept Demo · No payment processed' in pg.inner_text('#demo-banner'))
        check('desktop.upi_default', pg.is_checked('#pay-upi input[type=radio]'))
        check('desktop.payment_methods', pg.eval_on_selector_all('#cart-drawer input[name=payment]', 'els => els.length'), 3)
        pg.fill('#co-pin', '560001')
        pg.wait_for_timeout(200)
        check('desktop.pin_city', pg.input_value('#co-city'), 'Bengaluru')
        check('desktop.pin_state', pg.input_value('#co-state'), 'Karnataka')
        pg.click('#pay-cod')
        pg.wait_for_timeout(200)
        check('desktop.cod_fee_row', 'COD fee' in pg.inner_text('#cart-drawer'))
        pg.screenshot(path=str(OUT / 'live-desktop-checkout.png'))
        pg.click('#place-order-demo')
        pg.wait_for_timeout(250)
        check('desktop.demo_notice', 'No payment processed' in pg.inner_text('#demo-notice'))
        pg.click('#cart-drawer button[aria-label="Close bag"]')
        pg.wait_for_timeout(300)
        check('desktop.cart_closed', pg.query_selector('#cart-drawer') is None)

        # footer + lazy images
        scroll_through(pg)
        check('desktop.images_total', pg.evaluate('document.images.length') >= 12)
        check('desktop.images_broken', pg.evaluate("[...document.images].filter(i => !i.complete || i.naturalWidth === 0).map(i => i.src)"), [])
        check('desktop.footer_columns', pg.eval_on_selector_all('#footer nav', 'els => els.map(e => e.getAttribute("aria-label")).join(",")'), 'Shop,Support,Company,Policies')
        check('desktop.whatsapp_link', (pg.get_attribute('#whatsapp-link', 'href') or '').startswith('https://wa.me/'))
        check('desktop.footer_demo_note', pg.inner_text('#demo-footer-note').strip(), 'Concept Demo · Built for Showcase')
        check('desktop.no_hscroll_end', pg.evaluate('document.documentElement.scrollWidth <= window.innerWidth'))
        pg.screenshot(path=str(OUT / 'live-desktop-full.png'), full_page=True)
        check('desktop.console_errors', report['errors'], [])
        check('desktop.failed_requests', report['failed'], [])
        ctx.close()

        # ───────────────────────────── Mobile 390 px (fresh profile) ─────────────────────────────
        ctx_m = browser.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, is_mobile=True, has_touch=True)
        pm = ctx_m.new_page()
        errors_before = len(report['errors'])
        attach_listeners(pm)

        resp = pm.goto(URL, wait_until='networkidle')
        check('mobile.main_status', resp.status, 200)
        pm.wait_for_timeout(600)
        check('mobile.no_hscroll_top', pm.evaluate('document.documentElement.scrollWidth <= window.innerWidth'))
        check('mobile.hero_img_ok', pm.eval_on_selector('#hero-img', 'el => el.complete && el.naturalWidth > 0'))
        check('mobile.phone_chip_finder_text', 'choose model' in pm.inner_text('#phone-chip'))
        check('mobile.header_icon_btn_44', pm.eval_on_selector('#header-search-btn', 'el => [el.getBoundingClientRect().width, el.getBoundingClientRect().height].join("x")'), '44x44')
        pm.screenshot(path=str(OUT / 'live-mobile-hero.png'))

        # finder on mobile
        pm.eval_on_selector('#finder', 'el => el.scrollIntoView({block: "start"})')
        pm.wait_for_timeout(400)
        pm.select_option('#brand-select', 'apple')
        pm.wait_for_timeout(200)
        pm.select_option('#model-select', 'iphone-16-pro')
        pm.wait_for_timeout(250)
        check('mobile.finder_show_cases_h', round(pm.eval_on_selector('#show-cases-btn', 'el => el.getBoundingClientRect().height')), 48)
        pm.screenshot(path=str(OUT / 'live-mobile-model-finder.png'))
        pm.click('#show-cases-btn')
        pm.wait_for_timeout(1200)
        check('mobile.model_bar', 'Showing cases for iPhone 16 Pro' in pm.inner_text('#model-bar'))
        check('mobile.grid_columns', pm.evaluate("getComputedStyle(document.getElementById('product-grid')).gridTemplateColumns.split(' ').length"), 2)
        check('mobile.card_ratio', round(pm.eval_on_selector('#product-grid .product-card img', 'el => el.getBoundingClientRect().width / el.getBoundingClientRect().height'), 2), 0.8)
        check('mobile.tiles_2col', pm.evaluate("(() => { const t = document.querySelectorAll('#categories button'); const a = t[0].getBoundingClientRect(), b = t[1].getBoundingClientRect(), c = t[2].getBoundingClientRect(); return Math.abs(a.top - b.top) < 2 && c.top > a.top + 10; })()"))
        check('mobile.tile_tap_h', pm.eval_on_selector('#tile-cases', 'el => el.getBoundingClientRect().height') >= 44)
        check('mobile.no_hscroll_shop', pm.evaluate('document.documentElement.scrollWidth <= window.innerWidth'))
        pm.screenshot(path=str(OUT / 'live-mobile-catalog.png'))

        # quick add → model sheet (fresh context has no saved phone? we just saved iPhone 16 Pro, so use another product)
        # Reset storage to exercise the "no model chosen → bottom sheet" rule.
        pm.evaluate("localStorage.removeItem('casened.phone')")
        pm.reload(wait_until='networkidle')
        pm.wait_for_timeout(500)
        check('mobile.chip_after_reset', 'choose model' in pm.inner_text('#phone-chip'))
        pm.eval_on_selector('#shop', 'el => el.scrollIntoView()')
        pm.wait_for_timeout(300)
        pm.click('#product-grid .product-card:first-child button.quick-add')
        pm.wait_for_timeout(500)
        check('mobile.sheet_open', pm.query_selector('#model-sheet') is not None)
        check('mobile.sheet_add_disabled_until_model', pm.is_disabled('#sheet-add-btn'))
        pm.screenshot(path=str(OUT / 'live-mobile-model-sheet.png'))
        # search inside sheet
        pm.fill('#model-sheet-search', '16 pro')
        pm.wait_for_timeout(250)
        check('mobile.sheet_search_filters', pm.eval_on_selector_all('#model-sheet-list button', 'els => els.length') >= 1)
        pm.click('#model-sheet-list button[data-model="iphone-16-pro"]')
        pm.wait_for_timeout(200)
        check('mobile.sheet_add_enabled', pm.is_enabled('#sheet-add-btn'))
        pm.click('#sheet-add-btn')
        pm.wait_for_timeout(500)
        check('mobile.cart_open_after_sheet', pm.query_selector('#cart-drawer') is not None)
        check('mobile.cart_line_model', 'Model: iPhone 16 Pro' in pm.inner_text('#cart-lines'))
        check('mobile.remembered_after_sheet', pm.evaluate("localStorage.getItem('casened.phone')"), '"iphone-16-pro"')
        pm.screenshot(path=str(OUT / 'live-mobile-bag.png'))
        # mobile checkout preview
        pm.click('#proceed-checkout')
        pm.wait_for_timeout(400)
        check('mobile.checkout_demo_banner', 'Concept Demo · No payment processed' in pm.inner_text('#demo-banner'))
        check('mobile.checkout_no_hscroll', pm.evaluate('document.documentElement.scrollWidth <= window.innerWidth'))
        pm.screenshot(path=str(OUT / 'live-mobile-checkout.png'))
        pm.click('#cart-drawer button[aria-label="Close bag"]')
        pm.wait_for_timeout(300)

        # modal on mobile: Buy now without model shows the "Choose your phone model" message
        pm.evaluate("localStorage.removeItem('casened.phone')")
        pm.reload(wait_until='networkidle')
        pm.wait_for_timeout(500)
        pm.eval_on_selector('#shop', 'el => el.scrollIntoView()')
        pm.wait_for_timeout(300)
        pm.click('#product-grid .product-card:first-child h3 button')
        pm.wait_for_timeout(500)
        check('mobile.modal_open', pm.query_selector('#product-modal') is not None)
        check('mobile.modal_no_preselect', pm.query_selector('#pd-fits-line') is None)
        pm.click('#pd-add-btn')
        pm.wait_for_timeout(400)
        check('mobile.modal_model_error', 'Choose your phone model' in (pm.inner_text('#pd-model-error') if pm.query_selector('#pd-model-error') else ''))
        pm.screenshot(path=str(OUT / 'live-mobile-product-modal.png'))
        pm.click('#pd-model-list button[data-model="iphone-16-pro"]')
        pm.wait_for_timeout(200)
        check('mobile.modal_fits_line', pm.query_selector('#pd-fits-line') is not None)
        pm.click('#pd-buy-btn')
        pm.wait_for_timeout(500)
        check('mobile.buy_now_opens_checkout', pm.query_selector('#checkout-title') is not None)
        pm.click('#cart-drawer button[aria-label="Close bag"]')
        pm.wait_for_timeout(300)

        scroll_through(pm)
        check('mobile.images_broken', pm.evaluate("[...document.images].filter(i => !i.complete || i.naturalWidth === 0).map(i => i.src)"), [])
        check('mobile.no_hscroll_end', pm.evaluate('document.documentElement.scrollWidth <= window.innerWidth'))
        check('mobile.console_errors', report['errors'][errors_before:], [])
        pm.screenshot(path=str(OUT / 'live-mobile-full.png'), full_page=True)
        ctx_m.close()

        browser.close()

    report['ok'] = len(report['issues']) == 0 and not report['errors'] and not report['failed']
    REPORT_PATH.write_text(json.dumps(report, indent=2, ensure_ascii=False))
    print(json.dumps({'ok': report['ok'], 'issues': report['issues'], 'errors': report['errors'], 'failed': report['failed'],
                      'responses': report['responses']}, indent=2, ensure_ascii=False))
    sys.exit(0 if report['ok'] else 1)


if __name__ == '__main__':
    main()
