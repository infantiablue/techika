"""Python 3.10+ and aiohttp. Run with python3 scoreboard.py."""
import asyncio
import statistics
import time

from aiohttp import ClientSession, web
from aiohttp.test_utils import TestServer


async def run():
    changes = [time.perf_counter()]
    streams = {}

    async def score(request):
        return web.Response(text=str(len(changes) - 1))

    async def stream(request):
        kind = request.match_info["kind"]
        response = (web.WebSocketResponse() if kind == "ws" else
                    web.StreamResponse(headers={"Content-Type": "text/event-stream"}))
        await response.prepare(request)
        streams[kind] = response
        await finished.wait()
        return response

    async def publish():
        for _ in range(20):
            await asyncio.sleep(0.25)
            value = str(len(changes))
            changes.append(time.perf_counter())
            await streams["sse"].write(f"data: {value}\n\n".encode())
            await streams["ws"].send_str(value)

    async def measure(kind, receive):
        delays = []
        previous = 0
        size = reads = 0
        while previous < 20:
            data = await receive()
            now = time.perf_counter()
            reads += 1
            size += len(data)
            value = int(data.removeprefix(b"data: "))
            if value != previous:
                assert value == previous + 1, "Missed a change. Retry on an idle machine."
                delays.append(1000 * (now - changes[value]))
                previous = value
            if kind == "poll":
                await asyncio.sleep(0.1)
        print(kind, reads, "responses/events,", size, "bytes, median ms:",
              round(statistics.median(delays), 2))

    finished = asyncio.Event()
    app = web.Application()
    app.router.add_get("/score", score)
    app.router.add_get("/{kind:sse|ws}", stream)
    async with TestServer(app) as server, ClientSession() as client:
        async def poll():
            async with client.get(server.make_url("/score")) as response:
                return await response.read()

        async with client.get(server.make_url("/sse")) as sse, client.ws_connect(server.make_url("/ws")) as ws:
            async def event():
                return await sse.content.readuntil(b"\n\n")

            async def message():
                return (await ws.receive_str()).encode()

            try:
                await asyncio.wait_for(asyncio.gather(publish(), measure("poll", poll),
                                         measure("sse", event), measure("ws", message)), 15)
            finally:
                finished.set()


if __name__ == "__main__":
    asyncio.run(run())
