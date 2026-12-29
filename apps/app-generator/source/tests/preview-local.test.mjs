import test from 'node:test';
import assert from 'node:assert/strict';
import {STARTER_HTML,isCompleteHtml,isolatedPreview} from '../src/hooks/preview-local.mjs';
test('starter is complete; preview adds safety policy ahead of content',()=>{assert.equal(isCompleteHtml(STARTER_HTML),true);const html=isolatedPreview(STARTER_HTML);assert.ok(html.indexOf('Content-Security-Policy')<html.indexOf('<script>'));assert.ok(html.includes("connect-src 'none'"));assert.ok(html.includes("form-action 'none'"));assert.throws(()=>isolatedPreview('<p>fragment</p>'));});
test('head created for a complete HTML document without head',()=>{assert.match(isolatedPreview('<html><body>ok</body></html>'),/^<!doctype html><meta/);});
