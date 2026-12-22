#!/usr/bin/env python3
"""Danketsu Discord bridge (Phase A).

Run this on a machine/network where Discord API is reachable.
Required env vars:
- DISCORD_BOT_TOKEN
- DISCORD_GUILD_ID
- DISCORD_CHANNEL_ID
Optional:
- DANK_PREVIEW_PATH (default: /preview/93c30afc/)
"""

import asyncio
import os
from datetime import datetime, timedelta, timezone

import discord
from discord import app_commands

TOKEN = os.environ["DISCORD_BOT_TOKEN"]
GUILD_ID = int(os.environ["DISCORD_GUILD_ID"])
CHANNEL_ID = int(os.environ["DISCORD_CHANNEL_ID"])
PREVIEW_PATH = os.environ.get("DANK_PREVIEW_PATH", "/preview/93c30afc/")

intents = discord.Intents.default()
client = discord.Client(intents=intents)
tree = app_commands.CommandTree(client)


def preview_line() -> str:
    return f"Play now: {PREVIEW_PATH}"


@tree.command(name="dank_stats", description="Show your Danketsu run stats template")
async def dank_stats(interaction: discord.Interaction):
    msg = (
        "**Danketsu Hero Status**\n"
        "HP: [fill]  | Level: [fill]  | XP: [fill]/[fill]\n"
        "Relics: [fill]  | Daily runs left: [fill]\n"
        f"{preview_line()}"
    )
    await interaction.response.send_message(msg)


@tree.command(name="dank_daily", description="Show daily run briefing")
async def dank_daily(interaction: discord.Interaction):
    msg = (
        "**Daily Briefing**\n"
        "Reset: 00:05 UTC\n"
        "Recommendation: Safe farm if low HP, push Adept/Legend if full resources.\n"
        f"{preview_line()}"
    )
    await interaction.response.send_message(msg)


@tree.command(name="dank_play", description="Get one-turn combat guidance")
async def dank_play(interaction: discord.Interaction):
    msg = (
        "**One-turn combat guide**\n"
        "1) If HP < 35%: Defend or Guardian stance\n"
        "2) If enemy is fragile: Aggressive + Skill burst\n"
        "3) If unsure: Balanced + basic attack\n"
        f"{preview_line()}"
    )
    await interaction.response.send_message(msg)


async def wait_until(hour: int, minute: int, weekday: int | None = None):
    while True:
        now = datetime.now(timezone.utc)
        target = now.replace(hour=hour, minute=minute, second=0, microsecond=0)
        if target <= now:
            target += timedelta(days=1)
        if weekday is not None:
            while target.weekday() != weekday:
                target += timedelta(days=1)
        await asyncio.sleep((target - now).total_seconds())
        yield


async def daily_ping_loop():
    await client.wait_until_ready()
    channel = client.get_channel(CHANNEL_ID)
    if channel is None:
        return
    async for _ in wait_until(0, 5):
        await channel.send(
            "Daily runs reset is live. Your Ninava party is ready.\n"
            f"{preview_line()}"
        )


async def weekly_ping_loop():
    await client.wait_until_ready()
    channel = client.get_channel(CHANNEL_ID)
    if channel is None:
        return
    # weekday: Monday=0 ... Friday=5
    async for _ in wait_until(16, 0, weekday=5):
        await channel.send(
            "Weekend raid window is open. Time to push leaderboard.\n"
            f"{preview_line()}"
        )


@client.event
async def on_ready():
    guild = discord.Object(id=GUILD_ID)
    await tree.sync(guild=guild)
    print(f"Logged in as {client.user} | guild sync complete")


async def main():
    client.loop.create_task(daily_ping_loop())
    client.loop.create_task(weekly_ping_loop())
    await client.start(TOKEN)


if __name__ == "__main__":
    asyncio.run(main())
