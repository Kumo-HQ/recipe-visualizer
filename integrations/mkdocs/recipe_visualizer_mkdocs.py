"""Add an explicit Recipe Visualizer Markdown directive without raw HTML."""
import re
from urllib.parse import urlsplit
from xml.etree import ElementTree as etree
from markdown.blockprocessors import BlockProcessor
from markdown.extensions import Extension

DIRECTIVE = re.compile(r"^:::recipe-visualizer[ \t]+(\S+)(?:[ \t]+(\S+))?[ \t]*$")

def validate_source(value):
    if not value or any(ord(char) <= 32 or ord(char) == 127 or char == "\\" for char in value):
        raise ValueError("Recipe Visualizer JSON source must use HTTPS or be root-relative")
    if value.startswith("/") and not value.startswith("//"):
        return value
    try:
        url = urlsplit(value)
        if url.scheme == "https" and url.hostname and url.username is None and url.password is None:
            return value
    except ValueError:
        pass
    raise ValueError("Recipe Visualizer JSON source must use HTTPS or be root-relative")

class RecipeVisualizerBlock(BlockProcessor):
    def test(self, parent, block):
        return DIRECTIVE.fullmatch(block) is not None

    def run(self, parent, blocks):
        match = DIRECTIVE.fullmatch(blocks.pop(0))
        recipe, display = match.groups()
        attrs = {"recipe-src": validate_source(recipe)}
        if display:
            attrs["display-src"] = validate_source(display)
        etree.SubElement(parent, "recipe-visualizer", attrs)
        return True

class RecipeVisualizerExtension(Extension):
    def extendMarkdown(self, md):
        md.parser.blockprocessors.register(RecipeVisualizerBlock(md.parser), "recipe-visualizer", 76)

def makeExtension(**kwargs):
    return RecipeVisualizerExtension(**kwargs)
