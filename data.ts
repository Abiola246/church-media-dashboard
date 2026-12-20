export const services = ["Sunday Service", "Wednesday Bible Study"];
export const rows =
  `0|Arrival|2|desk|Confirm the main livestream workstation with the media lead if set for Wednesday. Sign in with the authorized main Windows account. Ask privately for access.|Correct workstation and account
0|Equipment startup|2|apps|Open ProPresenter 7 on Computer 2, then OBS Studio on Computer 1, then EasyWorship 7 on the Sunday workstation. Confirm workstation with lead.|All three open in order
0|Camera preparation|2|screen|Check movement in OBS. When using handheld, verify camera power, wireless link and input 5 preview before airing (p. 6).|Local picture only|black
0|ProPresenter preparation|7|slidesCheck|Check the correct slide on the stage LED and stage view on the booth TV. Verify with someone in the room.|Audience and Stage confirmed|slides
0|Audio testing|2|sound|Have someone speak into a service microphone.|Room sound and OBS meter movement|no sound
0|Event|2|find|Check today’s YouTube schedule for name, date and time. Avoid duplicate links.|Confirm the event path above
0|Event|3|channel|Chrome → YouTube → Living Word profile → YouTube Studio → Create → Go Live → Schedule Stream. Review any existing listing first.|Church channel confirmed
0|Event|3|reuse|For a new event select a previous service of the same type → Reuse Settings. Create New only for a different setup.|Matching setup
0|Event|3|details|Update the title. Keep the usual name and description except for special occasions. Compare the regular example and confirm audience suitability.|“No, it’s not made for kids”, no 18+ restriction, live chat and replay on, Anyone allowed, slow mode off
0|Event|3|save|Next → Visibility. Regular service Public. For tests use approved nonpublic visibility. Set correct date and 10:30 AM local Sunday time. Save and verify.|Listing matches
0|Event|3|safe|Verify approved nonpublic visibility and check every destination for public exposure.|No public test output
0|YouTube verification|4|youtube|OBS → Restream Channels → YouTube ⋯ → Edit → Event. Select today’s exact service, scroll down and Save. If missing recheck channel and schedule first.|Correct YouTube event|title
0|Destinations|4|facebook|Facebook ⋯ → Edit. Paste the matching title and date. Save.|Facebook title matches|title
0|Destinations|4|instagram|Instagram ⋯ → Edit. Paste the matching title and date. Save.|Instagram title matches|title
0|Destinations|4|targets|Identify channels by name and icon even if reordered. Read back title and date. Check enabled channels.|Only intended destinations enabled
0|OBS preparation|4|picture|Recheck OBS preview.|Moving picture|black
0|OBS preparation|4|audio|Recheck OBS audio meter.|Meter responds to speech|no sound
0|Going live|4|cue|On the team’s cue, select Start Streaming in OBS Controls.|Operator action recorded only|stopped
0|During service|4|yt|YouTube · Check viewer output if intended, otherwise confirm excluded.|Today’s title, motion and headphone audio|stopped
0|During service|4|fb|Facebook · Check viewer output if intended, otherwise confirm excluded.|Today’s title, motion and headphone audio|stopped
0|During service|4|ig|Instagram · Check viewer output if intended, otherwise confirm excluded.|Today’s title, motion and headphone audio|stopped
1|Power|6|power|Check both illuminated extension-strip switches before Zoom. Check red Scarlett and Blackmagic power lights and cables. If dark check supply with booth lead.|Both powered. Leave knobs and switcher settings alone
1|Screens|5|pair|Use Computer 2 (Dell XPS), upper PC on table for ProPresenter only when slides are needed.|Right pair for slides
1|Zoom|5|join|Computer 1 (HP), far left, lower computer below table. Open Zoom only → Bible Study → Start. Join computer audio, turn camera on and unmute when ready.|Meeting joined
1|Zoom|5|mic|Microphone arrow → Microphone (Scarlett 2i2 4th Gen). Microphone modes → Noise removal (default).|Correct microphone and mode|Zoom
1|Zoom|5|speaker|Select LG FHD (Intel(R) Display Audio). Run Test speaker and microphone.|Both tests pass|Zoom
1|Zoom|5|video|Video arrow → Blackmagic Design.|Moving picture|Zoom
1|Two-way check|5|out|Ask a remote participant to verify speech and video.|Clear speech and live video|Zoom
1|Two-way check|5|back|Ask them to speak back. Recheck LG output if silent.|Return audio heard|Zoom
2|Closeout|12|end|Wait for the service lead’s closing cue.|No announcement or prayer underway
0|Closeout|12|stop|Select Stop Streaming in OBS. Check YouTube, Facebook and Instagram individually. Ask channel operator to end any remaining live output.|All ended
0|Closeout|12|replay|Open intended replay. Check title and sound.|Correct replay|accidental
1|Closeout|12|leave|If hosting and finished, choose End Meeting for All. If another host continues, arrange handoff before leaving.|Camera and microphone no longer transmitting
2|Closeout|12|log|Record issues and follow-up below. Leave shared equipment as requested by the lead.|Handoff complete`
    .split("\n")
    .map((r) => {
      const [tag, group, page, id, step, result, help = ""] = r.split("|");
      return { tag: +tag, group, page, id, step, result, help };
    });
export const faults =
  `room|8|No sound in sanctuary|Check audio plugs in the usher’s room and choir’s room.|Confirm mixer main level is up. Ask sound operator to test one microphone.|Listen from the seating area.
feedback|8|Feedback · sharp squeal|Move microphone away from speaker and point away from its face.|Ask mixer operator to lower that microphone’s level.|Retest at speaking volume.
stream|8|No sound on stream · room works|Check MIC 1 and MIC 2 ON at camera console. Check both ends of red cable to mixer and main volume.|Have someone speak and watch OBS meter. Leave saved audio settings unchanged.|Listen to public feed with headphones.
send|8|Zoom no sound from room|Left PC → join computer audio and unmute. Select Scarlett 2i2 4th Gen and Noise removal (default).|Run microphone test.|Ask remote participant to confirm.
receive|8|Zoom no sound in booth|Ask remote speaker to unmute. Select LG FHD (Intel(R) Display Audio).|Run speaker test. If successful ask a second participant to speak.|Confirm return speech.
missing|5|Zoom device missing|Check both power switches, Scarlett and Blackmagic indicators and cables. If dark, check supply with the booth lead. Leave controls alone.|Reopen device menu.|Confirm device appears and retest.
tv|9|Black screen · camera TV|Turn TV and camera on. Check power and video plugs at both ends.|Match TV input to cable. For handheld only see HDMI 5.|Confirm moving picture.
black|9|Black screen in OBS|Check camera display first. If working, suspect an old session.|Before service reopen OBS without resetting settings. During broadcast coordinate interruption with lead first.|Verify preview, event and audio after reopening.
camera|9|Zoom black screen|Far left PC → enable video → Blackmagic Design.|Check switcher power and camera feed. For handheld only check receiver on HDMI 5.|Confirm motion remotely.
hand|6|Missing handheld shot · HDMI 5|Camera HDMI out → Accsoon TX with camera → wireless → RX in booth → Blackmagic HDMI input 5. Check camera power and wireless link. If other shots work, check the handheld path before any computer restart.|Ask switcher operator to preview input 5 before airing.|Move camera slightly and verify preview follows.
slides|7|Reversed presentation screens|ProPresenter 7 → Screens → Configure Screens. Audience → stage LED. Stage → booth TV.|Correct with presentation operator. Show familiar slide.|Ask room to confirm readable LED and check booth stage view.
text|7|Oversized EasyWorship text|Sunday Windows Display settings → Identify.|Have lead restore order 1, 2∣4, 3 if different.|Recheck same slide before changing fonts.
title|9|Wrong title or event|Verify actual event. If wrong event is live alert lead before switching.|For title error rename via OBS Restream or YouTube Studio. Match Facebook and Instagram.|Verify public titles.
offline|4|Preview works but viewers see nothing|Check OBS streaming and Restream event. Check each destination’s live status.|Inspect failed destination before interrupting others. Ask lead before restarting a working broadcast.|Verify viewer picture and headphone sound.
stopped|9|Stopped broadcast|Check one versus all. For one check its Restream entry.|If entire stream cannot resume coordinate PC restart, create replacement event and link and repeat pages 2–4.|Verify viewer feed and give verified new link to team.
pc|9|Frozen PC or glitches|Try simpler symptom checks first.|Coordinate normal restart. Only if completely unresponsive hold power button for forced shutdown. Unsaved work may be lost.|Repeat correct service workflow and verify viewer feed.
early|12|Accidental footage near beginning|Alert lead and stop ongoing unwanted picture or audio.|If lead decides to start over stop stream, create replacement event and repeat Restream checks. Approval required before deleting original recording.|Confirm new link.
late|12|Accidental footage midway or near end|Record start and end timestamps. After stream ends open recording in YouTube Studio Editor.|Preview trim or cut with lead. Save approved edit.|Verify playback and check Facebook and Instagram copies separately.`
    .split("\n")
    .map((r) => {
      let [id, page, name, first, next, verify] = r.split("|");
      return {
        id,
        page,
        name,
        first,
        next,
        verify,
        warn: [
          "pc",
          "black",
          "early",
          "late",
          "stopped",
          "offline",
          "title",
        ].includes(id),
      };
    });
export const photos: [number, number, string][] = [
  [75, 6, "Both illuminated extension switches"],
  [76, 6, "Red Scarlett 2i2 · Zoom audio"],
  [77, 6, "Blackmagic Design switcher · handheld receiver input 5"],
  [83, 7, "ProPresenter screen configuration"],
  [97, 10, "OBS audio devices"],
  [98, 10, "Blackmagic video capture properties"],
  [104, 11, "Camera controller with joystick"],
  [105, 11, "Camera switcher · MIC 1 and MIC 2"],
  [106, 11, "Mixer faders · ask sound operator"],
  [107, 11, "Sunday Windows sound output"],
  [51, 2, "OBS preview and meters"],
  [57, 3, "Reuse a matching service"],
  [58, 3, "Visibility and schedule example"],
  [64, 4, "Restream Channels and Controls"],
  [65, 4, "YouTube event selector"],
];
