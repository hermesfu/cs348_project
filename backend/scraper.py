import asyncio
import os

import mysql.connector
from dotenv import load_dotenv
from pyppeteer import launch

load_dotenv()

SQL1 = """INSERT INTO players (name, professional_team, h, hr, sb, rbi, r)
         VALUES (%s, %s, %s, %s, %s, %s, %s)
         ON DUPLICATE KEY UPDATE
             h=VALUES(h), hr=VALUES(hr), sb=VALUES(sb),
             rbi=VALUES(rbi), r=VALUES(r)"""

async def scraper(cnx, cursor):
    browser = await launch(
        executablePath='C:/Program Files/Google/Chrome/Application/chrome.exe',
        headless=False,
    )
    try:
        page = await browser.newPage()
        await page.goto('https://en.cpbl.com.tw/stats/recordall/', waitUntil='networkidle2')

        await asyncio.sleep(8)
        await page.waitForSelector('th[data-sortby="02"]', timeout=30000)
        await page.click('th[data-sortby="02"]')

        while True:
            await asyncio.sleep(1)
            rows = await page.querySelectorAll('table tr')
            batch = []

            for row in rows:
                cells = await row.querySelectorAll('td')
                if not cells:                      # skip header row
                    continue
                row_data = [
                    (await page.evaluate('(el) => el.textContent', c)).strip()
                    for c in cells
                ]

                columnzero = row_data[0].split('\n')
                playername = columnzero[3].strip()
                team = columnzero[2].strip()

                r = int(row_data[5])
                rbi = int(row_data[6])
                h = int(row_data[7])
                hr = int(row_data[11])
                sb = int(row_data[21])

                batch.append((playername, team, h, hr, sb, rbi, r))

            cursor.executemany(SQL1, batch)
            cnx.commit()

            if not await page.querySelector('a[class="next"]'):
                break
            await page.click('a[class="next"]')
        
        all_positions = ['IF', 'OF', 'C', '1B', '2B', '3B', 'SS', 'LF', 'CF', 'RF', 'Util']
        for i in range(2, 10):
            await page.select('#DefenceType', str(i))
            await page.click('input[value="Search"]')

            while True:
                await asyncio.sleep(1)
                rows = await page.querySelectorAll('table tr')

                for row in rows:
                    cells = await row.querySelectorAll('td')
                    row_data = []
                    for cell in cells:
                        text = await page.evaluate('(el) => el.textContent', cell)
                        row_data.append(text.strip())

                    #skip title line
                    if (not cells):
                        continue
                    
                    columnzero = row_data[0].split('\n')
                    playername = columnzero[3].strip()
                    team = columnzero[2].strip()

                    cursor.execute(
                        "SELECT player_id FROM players WHERE name = %s AND professional_team = %s",
                        (playername, team),
                    )
                    r = cursor.fetchone()
                    cursor.fetchall()
                    if r is None:
                        continue      

                    if i >= 7:
                        ifof = "OF"
                    else:
                        ifof = "IF"

                    cursor.execute(
                        "INSERT IGNORE INTO positions VALUES(%s, %s), (%s, %s), (%s, %s)",
                        (r[0], all_positions[i], r[0], "DH", r[0], ifof)
                    )
                    cnx.commit()

                if not await page.querySelector('a[class="next"]'):
                    break
                await page.click('a[class="next"]')
        
    finally:
        await browser.close()


def main():
    cnx = mysql.connector.connect(
        host=os.getenv("DB_HOST"),
        user=os.getenv("DB_USER"),
        password=os.getenv("DB_PASSWORD"),
        database=os.getenv("DB_DATABASE"),
    )
    cursor = cnx.cursor()
    try:
        cursor.execute("DELETE FROM players")
        cursor.execute("DELETE FROM positions")
        cnx.commit()
        asyncio.run(scraper(cnx, cursor))
    finally:
        cursor.close()
        cnx.close()


if __name__ == "__main__":
    main()