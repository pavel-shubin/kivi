"""Проверки целостности статического сайта (python3 -m unittest discover -s tests)."""
from html.parser import HTMLParser
from pathlib import Path
import json
import unittest
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parent.parent
VOID = {'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'param', 'source', 'track', 'wbr'}


class PageParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.stack = []
        self.errors = []
        self.ids = set()
        self.links = []
        self.scripts = []
        self.in_json = False
        self.json_text = ''

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag not in VOID:
            self.stack.append(tag)
        if 'id' in attrs:
            if attrs['id'] in self.ids:
                self.errors.append(f"Повтор id: {attrs['id']}")
            self.ids.add(attrs['id'])
        for attr in ('href', 'src'):
            if attr in attrs:
                self.links.append(attrs[attr])
        if tag == 'script' and attrs.get('type') == 'application/ld+json':
            self.in_json = True
            self.json_text = ''

    def handle_startendtag(self, tag, attrs):
        self.handle_starttag(tag, attrs)
        if tag not in VOID:
            self.handle_endtag(tag)

    def handle_endtag(self, tag):
        if tag in VOID:
            return
        if not self.stack or self.stack[-1] != tag:
            self.errors.append(f'Непарный тег: {tag}')
            return
        self.stack.pop()
        if tag == 'script' and self.in_json:
            self.scripts.append(self.json_text)
            self.in_json = False

    def handle_data(self, data):
        if self.in_json:
            self.json_text += data


class SiteTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.page = PageParser()
        cls.page.feed((ROOT / 'index.html').read_text(encoding='utf-8'))

    def test_markup_and_unique_ids(self):
        self.assertEqual(self.page.errors, [])
        self.assertEqual(self.page.stack, [])

    def test_local_references(self):
        for link in self.page.links:
            parsed = urlsplit(link)
            if parsed.scheme or parsed.netloc:
                continue
            if parsed.path:
                self.assertTrue((ROOT / unquote(parsed.path)).is_file(), link)
            elif parsed.fragment:
                self.assertIn(parsed.fragment, self.page.ids, link)

    def test_structured_data(self):
        self.assertTrue(self.page.scripts)
        for script in self.page.scripts:
            self.assertEqual(json.loads(script)['@context'], 'https://schema.org')

    def test_robot_rules(self):
        self.assertIn('Allow: /', (ROOT / 'robots.txt').read_text())


if __name__ == '__main__':
    unittest.main()
