# CoolLED, ESP32 and HUB75: an independent DIY developer's research notebook

**Updated December 29, 2026 — work in progress**

Have you gone down the rabbit hole of trying to control an LED sign from something other than its original phone app? So have we. If you have spent hours searching for documentation, comparing controllers or experimenting with Bluetooth, you are in good company. We hope this notebook saves someone else a little time, and we would genuinely like to hear what you have learned.

[View the one-page public research mind map (PDF)](LED-RESEARCH-MIND-MAP.pdf) for a visual overview of our six research branches, current validation status and next experiments.

## Why we started

This is an independent, noncommercial retirement hobby led by Dr. Dave Dulany, a retired business school academic with a doctorate specializing in information systems. The objective is to keep learning, build useful everyday displays, and enjoy practical experimentation. We are not affiliated with CoolLED, Waveshare or any other hardware vendor.

We started with consumer CoolLED signs in several sizes and wanted simple, readable clocks and custom displays rather than being limited to the available clock themes. That led to a broader question: could we make the signs we already own part of a flexible home display system, while also learning how to build a more open system from separately programmable panels?

Finding sufficiently detailed technical information about the transition from consumer LED signs to external controllers has taken considerable effort. We have not found a single comprehensive comparison that answers all our questions for the combinations of panels and controllers we are exploring. Information about one model does not necessarily apply to another. We hope to help fill that gap through reproducible observations, not assumptions about manufacturers or their intentions.

## What we have accomplished so far

### 1. Custom clocks on existing CoolLED signs

We developed the [Dendrdd Clock Designer](https://dendrdd.github.io/LED-Sign-Workshop/clock-designer/) to let owners design everyday clocks. Rather than replacing the sign's electronics, the designer communicates with its existing controller.

The current Android, web and Raspberry Pi releases share a catalog of 22 panel sizes, 18 color themes and 12 clock formats. Options include day/date/time layouts, color combinations, blinking colon, optional date/year fields where supported, inventory and device controls, and scheduling functions. Exact capabilities depend on the device and interface.

The December 28 matched release contains Android v0.16, web v0.6.1 and Raspberry Pi v0.8.1. The developer tested and approved Android v0.16 on his own phone and existing signs. Android software regression covered 4,752 combinations; the published Pi ZIP passed 43 software tests and the offline web package passed seven test suites. The live web interface was also checked for the shared options. Those results are encouraging but do **not** establish physical compatibility with all 22 panel sizes or Bluetooth operation on every platform. See the [release and validation notes](clock-designer/RELEASES.md) for exact details.

One lesson: keeping the options, actual downloadable packages and visible UI in step across platforms matters. A matching version label alone is not evidence of equivalent functionality.

### 2. Keeping existing CoolLED signs useful

We are investigating how to control existing signs through their original Bluetooth controller without physically altering them. We have prepared a Wi-Fi-to-Bluetooth ESP32-C6 bridge prototype, intended initially for one sign, and are awaiting hardware for end-to-end tests. We are also interested in the role a Bluetooth extender might play. An extender and a programmable bridge need not provide the same functionality, so we will evaluate them separately.

Our approach is deliberately non-destructive: preserve the working factory configuration, test one sign at a time, and keep a known-good method of controlling it available. We have not yet established that the bridge or extender delivers reliable remote control, supports multiple signs, or reconnects automatically.

### 3. Direct control of HUB75 displays

In parallel, we are exploring Waveshare RGB matrix hardware with a suitable controller and HUB75 interface. The appeal is direct responsibility for the display software: rendering, fonts, effects, schedules and behavior can be tailored to a project rather than relying on the features of a preconfigured consumer controller.

A HUB75 interface is a hardware interface, not a synonym for Bluetooth or Wi-Fi. A controller must be compatible with the particular panel and its electrical and timing requirements, and must implement the display driver. Do not assume a standard CoolLED sign exposes a compatible HUB75 connection just because it contains an RGB LED matrix. Investigate the exact model and interface before buying or connecting equipment.

We have begun experimenting with a standalone shelf-clock concept and a programmable content workflow; we are not claiming compatibility with every HUB75 panel or controller. A larger matrix or a different scan/configuration may have different requirements.

### 4. A home display system

Our broader interest is a Raspberry Pi content server that can schedule content for multiple independently configured display resolutions. We have prepared a software prototype with previews, simulated clients and an HTTP interface. Physical client integration and reliability remain subjects for testing. We are also investigating Home Assistant as a control and automation layer.

These are research directions, not a commercial product announcement or a promise of future features. We want to understand the practical limits of both approaches.

## CoolLED vs. HUB75: what we want to learn

The table distinguishes general design characteristics from questions we have not answered. It is not a verdict or an exhaustive product specification.

| Area | Existing CoolLED signs via original controller | HUB75 panel with compatible programmable controller | What we want to establish |
| --- | --- | --- | --- |
| Getting started | Integrated hardware and consumer app simplify initial use | Panel, controller, suitable power and compatible wiring/driver are needed | Total setup effort for a typical hobbyist |
| Display control | Existing protocol and controller determine supported actions | Application and display driver determine what can be rendered | Which operations are possible, and how reliably |
| Custom content | Custom clocks demonstrated on our signs; other content subject to protocol capabilities | Potential to implement custom rendering, fonts, effects and layouts | Readability, color quality, resolution constraints and practical formats |
| Bluetooth | Built into our existing signs | Not supplied by the HUB75 interface itself; depends on controller/software | Range, discoverability, connection stability and command handling |
| Wi-Fi | External bridge is under evaluation | Possible with a suitable Wi-Fi-capable controller and software | Setup difficulty, reliable updates, and reconnection after network loss |
| Independent operation | Factory controller runs supported stored content; exact persistence depends on model | Custom firmware can be designed to run locally | What survives power loss, loss of network and loss of server |
| Multiple signs | Need to identify and manage each original controller | Separate clients or supported multi-panel configurations | Independent addressing, scheduling, concurrency and practical limits |
| Integrations | External app/bridge must be compatible with the device protocol | Custom APIs can be implemented on a suitable controller | Raspberry Pi and Home Assistant workflows |
| Updates | Original firmware is kept unchanged in our bridge experiments | Custom firmware may support wireless updates if designed and validated for them | Recovery from failed updates; maintenance effort |
| Performance | Dependent on device protocol and original controller | Dependent on driver, panel timing, controller and software design | Transfer latency, refresh, smoothness, reliability and resource use |
| Cost | Existing signs can be reused; bridge hardware may add cost | Panel, controller, power supply, wiring and enclosure may all be needed | Comparable complete-system costs, not just advertised panel prices |
| Documentation | Technical detail has taken time to locate; model-specific behavior matters | Documentation and driver support vary by supplier and panel | Reproducible resources, examples, and explicit compatibility requirements |
| Safety and maintenance | Retain the original electronics and tested working configuration where possible | Take responsibility for correct voltage, current, wiring, cooling and maintenance | A safe, repeatable setup and recovery procedure |

We have not yet completed a fair side-by-side comparison. We would like to make this table more useful with real evidence and examples.

## Suggested experimental approach

- Record the panel's exact model, dimensions, controller, firmware (if known), and intended use.
- Establish that it works normally before attempting integration.
- Begin with a simple, visible test such as a static clock or message.
- Test one sign before adding multiple clients.
- For direct-connected panels, consult verified model-specific electrical documentation and use properly rated power and connections. Do not assume pinouts, voltage or signal compatibility.
- Test disconnection, reconnection, power cycling, content persistence and recovery. Record failures as well as successes.
- Distinguish software simulations and automated tests from observations on actual hardware.
- Add complexity only when the preceding test is understood and repeatable.

Useful references: [Clock Designer release notes and validation](clock-designer/RELEASES.md) and [Waveshare RGB matrix controller documentation](https://docs.waveshare.com/ESP32-S3-RGB-Matrix). Other projects and model-specific references are welcome.

## Acknowledging the people who came before us

A sincere thank-you to the original developers, independent experimenters, and open-source contributors who have explored LED sign control and shared their projects, code, documentation and discoveries publicly. Earlier community work gives newcomers a place to start and helps all of us ask better questions. If you were involved in one of those projects, we would be especially delighted to hear from you, learn about your experience and give your work appropriate credit. We also welcome links to original projects so that readers can find and acknowledge their authors.

## Have you been down the same rabbit hole? Let's compare notes.

We would especially like to hear from anyone who has:

- Controlled a standard CoolLED or CoolLEDUX sign without its original app.
- Successfully used an ESP32, Raspberry Pi, Bluetooth extender or Wi-Fi-to-Bluetooth bridge with an existing sign.
- Identified a well-documented model of a consumer sign with an accessible external interface.
- Driven a HUB75 panel with an ESP32 or other controller and encountered unexpected configuration or timing issues.
- Integrated either approach into Home Assistant, a local content server or a multi-display setup.
- Found helpful public documentation, open-source examples, inexpensive compatible hardware, or a particularly useful troubleshooting technique.
- Bought the wrong hardware or hit a dead end and learned why it did not work.

**You don't need to have solved everything to contribute.** Failed experiments, questions, observations and honest uncertainty are just as useful as successes. If the information was hard to find for you, chances are someone else could benefit from your experience.

[Open an issue or start a conversation on GitHub](https://github.com/Dendrdd/LED-Sign-Workshop/issues). Feel free to introduce yourself, ask a question, or share a link. If you prefer a private conversation, email [Dr. Dave Dulany](mailto:drdavedulany@gmail.com). Please avoid sharing private correspondence, credentials or sensitive device information in public issues.

A suggested starting point: What equipment did you use? What were you trying to accomplish? What worked, what didn't, and what do you still want to find out?

### An invitation to hardware manufacturers and suppliers

We also welcome contact from vendors, engineers and product developers who have equipment or documentation that may be particularly well suited to this research. If you offer programmable LED panels, HUB75 controllers, ESP32 development boards, Bluetooth or Wi-Fi connectivity products, or other practical tools for independent display projects, we would be interested in hearing about them.

Technical documentation, model recommendations, compatibility information and offers of evaluation hardware or demonstration samples are all welcome. Any evaluation would be independent, without a promise of endorsement, commercial purchase, positive review or publication. We will continue to distinguish observed results from untested claims. Please use the contact options above.

Whether you are new to LED signage or have years of experience, you are welcome here. We are not trying to sell anything; we are fellow hobbyists who enjoy learning from one another.

— **Dr. Dave Dulany (Dendrdd)**

*Onward and upward.*
