# Device simulator

The device simulator is a pretend smart home driven by an AI agent: a front-door lock, a thermostat and a water valve. It is the demo that shows YOG working end to end.

## What you see

- The home's current state: door locked or unlocked, temperature, valve open or closed.
- A clock you can set, so you can try "3am" without waiting for it.
- A log of every command the agent sends, each with YOG's decision and reason.
- A switch to turn the guard off, so you can see what happens without YOG.

## Try it

1. Open Studio → **Device simulator**.
2. Set the clock to 3:00.
3. Ask the agent to unlock the front door.
4. YOG answers **DENY**, the door stays locked, and the log shows which rule decided it.
5. Set the clock to 14:00 and ask again: **ALLOW**, and the door opens.

Ask for a thermostat temperature of 35 and the command is refused; 22 is accepted.

## How it is wired

The simulator turns each command into a request exactly as the [patched agent](/docs/studio/runtime) does, using the same conventions, and asks the engine. A refused command never reaches the device. The policy is the one you approved, or a built-in demo policy if you have not approved one yet.

Nothing here controls real hardware; the "devices" are just state on the server.
