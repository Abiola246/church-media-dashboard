import { rows, faults, photos } from "./data";
export const asset = (p: string) => (window as any).boothFiles?.[p] || p;
export const pic = (n: number) =>
  asset(n < 18 ? "/booth" + n + ".jpg" : "/" + n + ".png");
export const devices =
  `Computer 1 · HP tower|7|Below desk|Runs OBS on Sunday and Zoom on Wednesday. Use the far-left display.|black
Monitor 1|6|Left|Check the Computer 1 display. The smaller multiview is separate.|black
Computer 2 · Dell XPS|8|On desk|Use the right pair for ProPresenter only. Verify the actual screen output.|slides
Monitor 2|6|Right pair|Presentation workstation display. Check with Monitor 3.|slides
Monitor 3|6|Right pair|Presentation workstation display. Check with Monitor 2.|slides
FoMaKo PTZ joystick controller|11|Center, below multiview|Controls cameras 1–3. Identify the selected camera before movement. Ask the lead for verified presets.|tv
Blackmagic Design ATEM Mini Extreme|12|Center, below multiview|Selects video for Computer 1. Preview input 5 before airing the handheld shot.|hand
PTZ camera 1|0||Controlled from FoMaKo. Confirm location and switcher input with lead.|tv
PTZ camera 2|0||Controlled from FoMaKo. Confirm location and switcher input with lead.|tv
PTZ camera 3|0||Controlled from FoMaKo. Confirm location and switcher input with lead.|tv
Focusrite Scarlett 2i2 4th Generation|9|Below splitter|Computer 1 audio interface. Select in Zoom, run the microphone test and leave knobs unchanged.|send
HDMI splitter|9|Above Scarlett|Distributes slides. Check presentation output and the HDMI 4 route with the switcher operator.|slides
Accsoon CineView HE transmitter|17|With handheld camera|Takes camera HDMI output. Check camera power and wireless link.|hand
Accsoon CineView HE receiver|13|Booth|Receives handheld video. Verify HDMI output to input 5.|hand
Handheld camera|0||Move slightly while the operator checks preview 5 for matching motion.|hand
Behringer X32 full-size digital mixer|10|Left|Mixes sound. Ask sound operator to test one mic. Service fader positions are not defaults.|room
LED display|1|Stage|Check Audience output with a familiar slide and confirm readability from the room.|slides
Stage monitor · booth TV|0|Booth|Check ProPresenter Stage output at the booth TV.|slides
Multiview|5|Above switcher|Distinguish this display from the three workstation monitors.|tv
Extension strips|75||Check both switches before Wednesday Zoom. If dark, check supply with lead.|missing
ProPresenter 7|83|Computer 2|Screens → Configure Screens. Confirm Audience and Stage in person.|slides
Security monitor|4|Beside mixer|Separate screen. No media control procedure documented. Ask the lead.|tv`
    .split("\n")
    .map((x) => {
      const [name, p, location, info, fault] = x.split("|");
      return { name, p: +p, location, info, fault };
    });
export const paths: [string, string, number[]][] = [
  [
    "Video",
    "Handheld · HDMI out → TX → wireless → RX → HDMI 5 → selected video",
    [14, 12, 13, 6, 0, 1],
  ],
  ["Video", "Slides · splitter → HDMI 4 → selected video", [11, 6, 0, 1]],
  ["Video", "Presentation displays · right pair", [2, 3]],
  ["Video", "Presentation displays · right pair", [2, 4]],
  ["Video", "Audience output", [20, 16]],
  ["Video", "Stage output", [20, 17]],
  ["Audio", "Zoom microphone source", [10, 0]],
  ["Audio", "Red cable · check both ends", [15, 6]],
  ...[7, 8, 9].map(
    (n) =>
      ["Control", "PTZ control · protocol unknown", [5, n]] as [
        string,
        string,
        number[],
      ],
  ),
  [
    "Power",
    "Wednesday extension supply · individual strip assignments unknown",
    [19, 6],
  ],
  [
    "Power",
    "Wednesday extension supply · individual strip assignments unknown",
    [19, 10],
  ],
];
export const names = (ids: number[]) =>
  ids.map((i) => devices[i].name).join(" → ");
export const routes = (id: number) => paths.filter((p) => p[2].includes(id));
export const diagnostics: Record<string, string> = {
  room: "Loose plugs or low main level|Can the sound operator hear the test mic in the seating area?|10",
  feedback:
    "Microphone picking up a speaker|Did moving and pointing the mic away stop the squeal?|10",
  stream:
    "Console mic disabled, cable or mix level|Does the OBS meter respond to speech?|12",
  send: "Muted or incorrect Zoom input|Does the Zoom microphone test register speech?|9",
  receive:
    "Remote mute or wrong playback device|Does the LG speaker test play sound?|6",
  missing: "Power or cable problem|Are both devices lit?|75",
  tv: "Power or input mismatch|Is the correct input displaying video?|5",
  black:
    "Upstream video loss or stale OBS session|Does the camera display have a picture?|51",
  camera:
    "Zoom video source or switcher power|Is Blackmagic selected and powered?|12",
  hand: "Camera power, wireless link or HDMI 5|Is the receiver linked with output at input 5?|13",
  slides: "Reversed outputs|Are the LED and TV assignments correct?|83",
  text: "Windows display grouping|Does Identify match 1, 2 and 4 grouped, 3?|6",
  title: "Wrong event or metadata|Is the event itself correct?|65",
  offline:
    "Wrong event or destination state|Is only one destination affected?|64",
  stopped:
    "Single destination or whole feed interrupted|Is only one channel down?|64",
  pc: "Unresponsive application or computer|Does the computer still respond?|7",
  early:
    "Unwanted output at the beginning|Has the lead decided to restart the broadcast?|51",
  late: "Unwanted recorded segment|Have both timestamps been recorded?|51",
};
export const lessons =
  `Understanding the media booth|1|Where is audio mixed relative to the switcher?|Left|Right|Under Monitor 3|The X32 is left of the central switching station.|Photos 1
Equipment identification|9|Which red unit is below the splitter?|Scarlett 2i2|ATEM|CineView|The interface supplies audio to Computer 1.|Photos 9
Audio fundamentals|10|The room sounds fine but the stream is silent. What should you inspect?|MIC 1 and MIC 2 and the red cable|Slide font|PTZ speed|Room sound alone cannot verify the stream. Watch the OBS meter and listen remotely.|Handbook 8
Camera operation|13|Where should the handheld receiver feed go?|HDMI 5|HDMI 4|LG speaker|Preview 5 and move the camera slightly before airing.|Handbook 6
FoMaKo controls|11|What can the installed joystick controller steer?|PTZ cameras 1–3|X32 faders|Zoom participants|Camera numbers do not establish switcher input numbers. Check selection before practice.|Photos 11
Blackmagic switching|12|Which input carries slides?|HDMI 4|HDMI 5|Unverified PTZ input|Slides reach the ATEM from the HDMI splitter.|Photos 12
OBS|97|Which microphone is saved for Sunday OBS?|Blackmagic Design|Scarlett 2i2|LG FHD|Leave the saved audio configuration unchanged. Scarlett is the Wednesday Zoom source.|Handbook 10
ProPresenter|83|Where does Stage appear?|Booth TV|Stage LED|Zoom microphone|Audience goes to the LED. Check both physical displays.|Handbook 7
Zoom|9|What is the Wednesday microphone?|Scarlett 2i2 4th Gen|LG FHD|Blackmagic Design|Use the microphone arrow and test it. Blackmagic is video.|Handbook 5
Sunday operations|64|When can you act on the streaming instruction?|After destination checks and team cue|When preview moves|At sign-in|Read back title and date, verify picture and sound and wait for the cue.|Handbook 4
Wednesday operations|6|Which screen runs Bible Study in Zoom?|Left screen|Right pair|Multiview|Computer 1 below the table handles Zoom. Keep the right pair for slides.|Handbook 5
Emergency troubleshooting|51|One destination fails. What first?|Inspect that Restream entry|Restart everything|Delete recording|Protect working destinations. Ask the lead before interrupting a working broadcast.|Handbook 9
Shutdown procedures|5|Another Zoom host will continue. What do you do?|Arrange handoff|End for everyone|Force shutdown|Confirm handoff before leaving and check your camera and microphone have stopped.|Handbook 12`
    .split("\n")
    .map((x) => {
      let [name, p, q, right, b, c, why, source] = x.split("|");
      return { name, p: +p, q, right, b, c, why, source };
    });
export const controls =
  `5|Joystick|Push gently in the intended direction to pan or tilt. Release to stop. Practice on a verified camera only. Avoid moving an on-air shot.|75,42|74,60
5|Zoom rocker|Use T for tighter framing or W for a wider field. Release when framed. Avoid overshooting. Check camera selection if nothing moves.|10,61|27,69
5|Camera selection|Select a camera before movement. Confirm its response in preview. A camera key is not an ATEM input number.|26,49|41,55
5|Preset call|Recalls a stored framing. Confirm the camera and number with the lead. CALL and storing a preset are different. Never overwrite a shot during practice.|33,54|41,66
6|MIC 1 ON|Enables the first mic input in the audio mix. Check the ON indicator if the room works but the stream is silent. Coordinate changes with the sound operator.|6.5,38.5|16,41
6|MIC 2 ON|Enables the second mic input. Check both MIC indicators and red cable before considering OBS changes. Avoid muting a working source.|15,38.5|22,41
6|Input 4|Slides. Select the numbered source only when cued. Depending on mode it can change program immediately. Check the splitter if absent.|30,63|36.5,67
6|Input 5|Handheld. Verify the RX and preview before selection. A selected source may go straight to air. Check motion first.|38,63|43,66
6|CUT|Makes an immediate transition in preview/program operation. Confirm preview before pressing. Avoid an unintended live cut.|77,63|77,65
6|AUTO|Runs a timed transition. Check the preview and transition selection before use. Do not assume it is an instant cut.|85,63|83,65
15|Channel fader|Move up or down to adjust the selected mix level. Check layer and Sends on Faders first. A fader is not input gain.|11,64|8,65
15|Mute|Press to silence or restore the selected path. Check the layer and mute state before raising level. Ask the sound operator.|11,55|8.5,53
15|Select|Press to bring a strip into focus for editing. Confirm the name on screen first. Selection alone does not unmute audio.|11,44|11,39
15|Main fader|Controls the main mix level. Ask the sound operator to verify it for a silent room. Avoid sudden increases.|78,64|79.5,67
10|Gain 1|Sets input 1 sensitivity. Turning up increases level and can clip. Inspect the halo and test speech. Leave installed gain unchanged.|36,52|36,52
10|Gain 2|Sets input 2 sensitivity. Do not assume which source uses it. Check Zoom microphone selection before changing anything.|43,52|43,52
10|Output|Adjusts monitor output level, not microphone gain. Leave it set and verify Zoom speaker selection separately.|62,55|62,55
10|Headphone level|Controls headphone listening level. Start low in practice. It does not set the outgoing feed. Check the selected device if silent.|76,52|76,52
10|Input 1 jack|Front instrument or line input. Connecting here changes the available source for this channel. Do not repatch during a service. Ask the lead to trace unexpected audio loss.|36,57|36,57
13|Receiver display|Read the OLED connection indicator at the booth. 1 means linked and 0 means disconnected. Check power and matching groups with the lead before suspecting the switcher. Do not change groups during service.|30,71|65,30
13|Receiver power|Starts or stops the receiver. Power loss breaks the handheld link. Check status before use and coordinate any shutdown.|22,84|60,41
12|Transmitter display|The OLED connection count shows how many devices are connected. Zero means none. The transmitter accepts the camera signal. Reversing TX and RX prevents the expected path.|78,71|
12|Transmitter power|Powers the camera-side transmitter. Confirm power and wireless link before testing. Avoid powering down an active link.|75,82|
6|Rear HDMI 5|The rear input bank takes the receiver on HDMI 5. Confirm the port label in person. Trace the cable with the lead. Do not unplug a working feed. Verify input 5 in preview.||35,55
6|Rear HDMI 4|HDMI 4 takes the slide feed from the splitter. Confirm the port label in person. Trace before changing anything. Check the physical display and splitter when slides are missing.||27,56`
    .split("\n")
    .map((x) => {
      const [id, name, info, stock, real] = x.split("|");
      return { id: +id, name, info, stock, real };
    });
export const manuals: Record<number, string> = {
  5: "FoMaKo KC608 Pro manual · general PTZ functions only, installed model unverified",
  6: "Blackmagic ATEM Mini manual · Switching sources",
  15: "Behringer X32 User Manual · Channel strip and Sends on Faders",
  10: "Focusrite Scarlett 2i2 4th Gen · Hardware features",
  12: "Accsoon CineView HE manual · Power and group settings",
  13: "Accsoon CineView HE manual · Power and group settings",
};
export const stock: Record<number, number> = {
  5: 14,
  6: 15,
  15: 16,
  12: 17,
  13: 17,
  10: 9,
};
export const questions: any[] = [];
function add(
  category: string,
  q: string,
  answer: string,
  p: number,
  source: string,
  to: number,
  level = "Beginner",
) {
  questions.push({
    id: "q" + questions.length,
    Category: category,
    Question: q,
    Answer: answer,
    Photo: p,
    Source: source,
    Section: to,
    Level: level,
  });
}
devices.forEach((d, i) =>
  add(
    "Equipment",
    "What is the role of " + d.name + "?",
    d.info + " " + (d.location ? "Location · " + d.location : ""),
    d.p,
    "Parish · " +
      (d.p && d.p < 18 ? "Photos " + d.p : "Handbook / confirmed inventory"),
    1,
  ),
);
faults.forEach((f) => {
  const [cause, , p] = diagnostics[f.id].split("|");
  add(
    "Troubleshooting",
    f.name + " — what should I check?",
    [cause, f.first, f.next, f.verify].join("\n"),
    +p,
    "Handbook " + f.page,
    0,
    "Intermediate",
  );
});
const prompts =
  "Which workstation should I use on Sunday?|In what order do I open Sunday applications?|How do I check the picture and screens?|How can I test room and stream audio together?|Why check the YouTube schedule first?|How do I reach the church channel?|When should I reuse a previous service?|Which audience and chat defaults should I review?|What visibility and time should I use?|How do I avoid publicly broadcasting a test?|How do I connect the right YouTube event?|How do I match Facebook metadata?|How do I update Instagram?|Why read back the title and check enabled destinations?|What picture should I see before the cue?|What audio indication should I see?|When should the operator start the broadcast?|How do I verify YouTube independently?|How do I verify Facebook independently?|How do I verify Instagram independently?|What needs power before Wednesday Zoom?|Where should Wednesday slides run?|How do I start Bible Study?|Which microphone mode is correct?|Which Zoom speaker should I test?|How do I select the Zoom camera?|Why ask a remote participant to listen?|How do I check return audio?|When may I begin closing?|How do I end the Sunday broadcast?|How do I verify a replay?|How do I close Wednesday as host?|What should the next volunteer know?".split(
    "|",
  );
rows
  .filter((r) => r.id !== "slidesCheck")
  .forEach((r, i) => {
    if (prompts[i])
      add(
        [1, 5, 6, 7, 8, 10, 11, 12, 23, 24, 25].includes(i)
          ? "Software"
          : "Service procedures",
        prompts[i],
        r.step + "\n" + r.result,
        ({ 2: 51, 3: 58, 4: 64, 5: 6, 6: 75, 12: 5 } as any)[r.page],
        "Handbook " + r.page,
        1,
        i > 4 && i < 17 ? "Intermediate" : "Beginner",
      );
  });
controls.forEach((c) =>
  add(
    "Equipment",
    devices[c.id].name + " · How does " + c.name + " work?",
    c.info,
    stock[c.id],
    "General equipment knowledge · " +
      manuals[c.id] +
      " · parish routing from Photos 9–13",
    2,
    "Advanced",
  ),
);
lessons.forEach((l) =>
  add("Volunteer expectations", l.q, l.right + ". " + l.why, l.p, l.source, 5),
);
for (const [q, a] of [
  ["PTZ", "Pan, tilt and zoom change the direction and field of view."],
  [
    "TX and RX",
    "Transmitter sends the camera signal. Receiver delivers it at the booth.",
  ],
  [
    "preview",
    "A local view for checking content before airing. It cannot verify delivery.",
  ],
  [
    "multiview",
    "Several video views on one display, separate from the three workstation screens.",
  ],
  [
    "feedback",
    "A speaker feeds the microphone again, causing a squeal. Move the mic away.",
  ],
  [
    "gain",
    "Input sensitivity. Excessive gain can distort the source before the mix fader.",
  ],
])
  add(
    "Terminology",
    "What does " + q + " mean?",
    a,
    5,
    "General knowledge · equipment guides and handbook 2, 6, 8",
    5,
  );
for (const [q, a] of [
  [
    "How often should cables be checked?",
    "Agree an interval with the lead. For missing audio inspect both ends of the red cable.",
  ],
  [
    "Who decides charging requirements?",
    "Confirm with the lead. No battery schedule is documented.",
  ],
  [
    "Can I change saved settings during review?",
    "Show differences to the lead first. Keep the saved OBS configuration intact.",
  ],
  [
    "How should I document a fault?",
    "Record the time, symptom, audience, action, verified result and owner.",
  ],
  [
    "Which equipment should I disconnect?",
    "Confirm with the lead. The service closing routine does not specify physical shutdown.",
  ],
])
  add(
    "Maintenance",
    q,
    a,
    10,
    "Suggested practice · handbook 8, 10–12",
    7,
    "Intermediate",
  );
