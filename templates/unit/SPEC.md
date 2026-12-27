---
id: area.unit-name        # stable; tests, traces and unit.json refer to it
risk: standard            # critical, standard or low
owner: team-or-person
depends_on: []            # ids of the units whose contracts it uses, never in a circle
# shared: specs/name@1.2.0  # only if the requirements stand in a spec that several apps share
---

# Unit name

A low-risk unit needs only *Purpose*, and *Stored data* if it stores something. Delete the rest there.

## Purpose

One sentence: who needs this, and what they can do with it.

## Way in

How somebody gets here from the start page, and what they press. One test walks
this path. Delete this section if nobody opens the unit themselves.

- ABC-1  …

## Requirements

One testable sentence each: when something happens, the system does something.
Name the number, the rounding and what happens exactly at the edge, because
whoever writes the test sees only this file and the contract. Never reuse an ID.
Each one needs at least one test in `acceptance/` that names it.

- ABC-2  When …, the system …

## Always true

What must hold for every input. Each line gets a property-based test.

- ABC-A1  …

## Limits

Speed, size, rate and cost, as numbers. They are requirements like the others.

- ABC-3  …

## Stored data

Everything this unit stores: where, under which name, in what form, and for how
long. A database, a file and a visitor's browser all count. A rebuild that picks
another name loses the data and still passes every other test, so the first
requirement here is always the same. When a row is deleted is one too. Migrations
go in `migrations/`, beside this file. Delete this section if the unit stores
nothing.

- ABC-4  Data that the last release stored can still be read.

## Signals

The events and metrics this unit emits. Dashboards depend on these names, so a
requirement names them, and a rebuild keeps them.

- ABC-5  …

## Judged by eye

What no test can check, where to look, and the approved picture to hold it to.
No IDs here. Delete this section if the unit shows nothing.

## Not covered

What someone might expect here and won't find, also what old code did by accident.

## Why

Links to the decision records behind this unit, and what was tried and dropped.

## Open questions

Write each one as `OPEN: …`. An open question blocks the merge. Delete this section when it's empty.
