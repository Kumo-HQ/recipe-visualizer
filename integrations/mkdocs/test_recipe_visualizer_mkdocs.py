import unittest
from markdown import markdown
from recipe_visualizer_mkdocs import RecipeVisualizerExtension

class TestRecipeBlock(unittest.TestCase):
    def convert(self, source):
        return markdown(source, extensions=[RecipeVisualizerExtension()])

    def test_recipe_with_optional_display(self):
        self.assertEqual(
            self.convert(":::recipe-visualizer /recipes/demo.json https://example.com/visualizer.json"),
            '<recipe-visualizer display-src="https://example.com/visualizer.json" recipe-src="/recipes/demo.json"></recipe-visualizer>',
        )

    def test_unsafe_sources(self):
        for source in ("javascript:alert(1)", "//evil.example/x", "http://example.com", "https://u:p@example.com/x"):
            with self.subTest(source=source), self.assertRaises(ValueError):
                self.convert(":::recipe-visualizer " + source)

    def test_attributes_are_escaped(self):
        self.assertIn("&quot;", self.convert(':::recipe-visualizer /recipes/a"b.json'))

    def test_indented_code_stays_code(self):
        self.assertIn("<pre><code>", self.convert("    :::recipe-visualizer /recipes/demo.json"))
