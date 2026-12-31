"""Records the sentences of lines.js as mp3 files, except our own recordings ("who":"own"). Once: pip install edge-tts. Then: python vo/record.py, or only some: python vo/record.py talk1 star3 (needs internet)."""
import asyncio, json, pathlib, sys
import edge_tts

HERE = pathlib.Path(__file__).parent
source = (HERE / "lines.js").read_text(encoding="utf-8")
lines = json.loads(source[source.index("const VO=") + 9:].rstrip().rstrip(";"))


async def record(line, limit):
    async with limit:
        await edge_tts.Communicate(line.get("say", line["text"]), line["who"]).save(str(HERE / f"{line['file']}.mp3"))
        print("recorded", line["file"])


async def main():
    limit = asyncio.Semaphore(4)
    await asyncio.gather(*(record(line, limit) for line in lines if line["who"] != "own" and (not sys.argv[1:] or line["file"] in sys.argv[1:])))


asyncio.run(main())
