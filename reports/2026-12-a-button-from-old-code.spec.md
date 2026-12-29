---
id: ui-kit.near-me-button
risk: standard   # critical, standard or low
owner: somebody   # the only line that is different here
depends_on: []   # the IDs of other units it uses
---

# Near me button

## Purpose

A visitor who wants a café or a brewery close by presses one button, and gets the places around them.

## Requirements

"Title" is the button's `title` attribute, the text that a mouse shows after a moment. "The help window" is what
`openModal('LOCATION_HELP')` opens (`contract.md`). "The permission" is what the browser's Permissions API says about
`geolocation`: granted, denied, or prompt when nobody has decided yet.

### Before a click

- NEA-1  When it appears, it reads "Discover Nearby" with a map pin, and its title is "Find places near me".
- NEA-2  When it appears, it reads the permission, which asks the visitor nothing.
- NEA-3  When the permission is denied, it reads "Enable Location" with a warning triangle in place of the pin, before any click too, and in place of "Try Again". Its title stays what it was.
- NEA-4  When the permission changes while the page is open, it changes its text and its icon at once, without a click. While it waits for a position, it goes on reading "Locating...".
- NEA-5  When the browser can't tell the permission, because it has no Permissions API or the question fails, it works as if nobody had decided yet.

### A click

- NEA-6  When it is clicked, it reads the permission again. If that is denied, it opens the help window and asks for no position.
- NEA-7  When it is clicked and the permission isn't denied, it asks the browser for the position, once: low accuracy, not older than 60 seconds, and within 10 seconds, or within 15 on iOS and Android. Android means that the user agent contains "Android", in capitals or not.
- NEA-8  When the user agent names an iPhone, an iPad or an iPod, or the platform is `MacIntel` with more than one touch point, it takes the device for iOS. An iPad calls itself a Mac.
- NEA-9  When it waits for the position, it reads "Locating...", can't be pressed, and its title is "Find places near me".
- NEA-10  When it is clicked twice before the browser has answered anything, it asks for the position once.
- NEA-11  When the position arrives, the browser loads `/places?lat=50.0755&lng=14.4378`, with the numbers exactly as it gave them, not rounded.

### When it doesn't work

- NEA-12  When the first request times out, it asks a second time by itself, with low accuracy, within 20 seconds and not older than 5 minutes, and goes on reading "Locating...".
- NEA-13  When the second request fails too, for any reason but a no, also because the device can't find its position, it reads "Try Again" with the pin, and its title is "Location request timed out. Please try again or check your location settings". It doesn't ask a third time.
- NEA-14  When "Try Again" has stood there for 10 seconds, it reads "Discover Nearby" again. Each "Try Again" gets its own 10 seconds.
- NEA-15  When the visitor says no, to the first request or to the second, it opens the help window and reads "Enable Location" with the warning triangle. The title is "Location permission denied. Please allow location access in your browser settings", and on iOS "Location access denied. Please enable in Settings > Privacy > Location Services > Safari".
- NEA-16  When the permission is no longer denied after a no, because the visitor has allowed the location or wants to be asked again, it reads "Discover Nearby" with the pin and its first title again, without a click.
- NEA-17  When the first request fails because the device can't find its position, it reads "Discover Nearby" with the pin, and its title is "Unable to determine your location. Please check your device settings".
- NEA-18  When the first request fails with an error of any other kind, it reads "Discover Nearby" with the pin, and its title is "Failed to get your location".
- NEA-19  When the page isn't secure, a click asks for no position. It reads "Discover Nearby" with the warning triangle, and its title is "Location requires a secure connection (HTTPS)". A second click ends in the same text, icon and title. Secure means that `window.isSecureContext` is true, or the address starts with `https:`, or the host is `localhost`.
- NEA-20  When the browser has no geolocation at all, a click changes the title to "Geolocation is not supported by your browser". The text and the pin stay.
- NEA-21  When it is clicked again after an error, that error is gone at once: the pin and the first title are back, before the browser answers anything. Only a permission that is still denied keeps "Enable Location" and the triangle.
- NEA-22  When it leaves the page, it stops listening to the permission, and a position that arrives later loads no page.
- NEA-23  When it stands in a form, a click doesn't send the form.

## Always true

- NEA-A1  It never asks for a position before a click, and never has two requests running.
- NEA-A2  Whatever a request ends with, the button can be pressed again afterwards.

## Stored data

It stores nothing. The position goes into the address of the next page, and so into the browser's history.

## Judged by eye

`acceptance/look.png` shows its states in windows of 390, 1280 and 1600 px. It is as wide as what it stands in, white,
with a 2 px border and bold capitals in the colour `primary`.

In the search form it stands above the button "Search", and has the same height and the same corners in every window:

| Window | Height | Corners | Text |
| --- | --- | --- | --- |
| up to 767 px | 56 px | 8 px | 14 px |
| 768 to 1,023 px | 62 px | 8 px | 16 px |
| 1,024 to 1,499 px | 62 px | 12 px | 16 px |
| from 1,500 px | 72 px | 12 px | 16 px |

While it waits, it fades to 70 %, the pin pulses and the cursor says wait. While it is pressed, it shrinks to 95 %, and
back, in 0.2 seconds. The triangle is orange. When a key has reached it, it has the same ring as the buttons of the admin
area.

## Not covered

What the old code did by accident. A rebuild may do it differently:

- Which comes first when the permission is denied and the page isn't secure or the browser has no geolocation: the help window or the message.
- What the icon is while it waits, when the permission becomes denied in that moment.
- What a no or a time-out does once the button has left the page.
- What it reads between the arrival of the position and the next page.
- What the title says once "Try Again" has gone back to "Discover Nearby".
- Coordinates so close to zero that JavaScript writes them with an exponent.

Known gaps, which need a decision about the design and not a rebuild:

- After NEA-17, NEA-18 and NEA-20 nothing changes that somebody on a phone could see, because the title needs a mouse.
- No error is announced to a screen reader.

The help window has its own mistakes, and doesn't belong to this unit.

## Why

- The coordinates aren't rounded, because the page of places sorts by distance. Rounding them would protect the visitor's privacy better. Nobody has asked for it so far.
- The second request takes an older position, because phones often have one when a fresh one takes too long.
