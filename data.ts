export const services = ["Sunday Service", "Wednesday Bible Study"];
export const rows =
  `0|Equipment startup|7|desk|Check power on the Blackmagic switcher, cameras, HDMI splitter and Scarlett.|All powered. Keep existing settings.
0|ProPresenter preparation|7|apps|On Computer 2 (Dell XPS), open ProPresenter only. Load today’s playlist on Monitors 2 and 3.|Lyrics, scripture and announcements ready
0|ProPresenter preparation|6|slidesCheck|Screens → Configure Screens. Check Audience on stage LED and Stage on booth TV. Send a test slide through the virtual monitor and splitter. Advance once.|Both displays correct and HDMI 4 preview updates|hdmi
0|OBS preparation|7|screen|On Computer 1 (HP below desk), open OBS on Monitor 1. Check Blackmagic video.|Picture moves|black
0|Camera preparation|5|picture|Preview PTZ 1–3. Before moving a camera confirm another shot is live. Select on FoMaKo, make a small adjustment and let it settle. Check handheld power, wireless link and movement on HDMI 5. Set opening shot.|Shot verified by preview, never by assuming PTZ input numbers|hand
0|Audio testing|4|sound|Have someone speak into a service microphone. Check Scarlett activity, unmuted Scarlett meter in OBS and headphone sound.|Clear speech reaches Computer 1|stream
0|YouTube verification|9|youtube|Confirm church channel, service title, date and scheduled time. If OBS offers a broadcast selector, choose the matching existing event. If missing, incorrect or unclear, pause and ask the media lead.|Correct scheduled YouTube event confirmed|title
0|YouTube verification|9|audio|Recheck opening Blackmagic picture, service title and Scarlett meter. Mute public playback or use headphones.|Picture and sound ready without feedback|echo
0|Going live|9|cue|On the service cue, select Start Streaming in OBS. Confirm the correct YouTube event receives the preview.|Operator action recorded only|offline
0|Going live|9|live|If YouTube is waiting for manual start, confirm the event and select Go Live there. If already live, proceed to verification.|Intended YouTube event confirmed live manually|stopped
0|During service|9|yt|Open the actual public link on a separate device with headphones. Allow for stream delay. Tell the team when verified.|Correct title, moving picture and one clear audio feed|meter
0|During service|9|monitor|Watch Monitor 1 at each switch. Check public playback after the first slide, return to PTZ and first handheld shot. Take HDMI 4 on cue and return to camera before preparing private material.|Picture correct and sound continuous after each switch|hdmi
1|Power|8|power|Check both power switches, Scarlett and Blackmagic power indicators.|Both powered. Leave controls unchanged|missing
1|Slides|8|pair|On Computer 2, use only ProPresenter on Monitors 2 and 3. Load Bible Study slides if needed.|Correct presentation ready
1|Slides|6|ws|Check Audience on stage LED and Stage on booth TV. Advance a test slide via virtual monitor and HDMI splitter.|HDMI 4 preview matches and updates|hdmi
1|Zoom|10|join|Computer 1, far-left Monitor 1. Open Zoom only. Find Bible Study and select Start.|Meeting started
1|Zoom|10|mic|Join computer audio. Use the microphone arrow to select Microphone (Scarlett 2i2 4th Gen).|Correct microphone selected|send
1|Zoom|10|speaker|Choose LG FHD (Intel(R) Display Audio) and Noise removal (default).|Speaker and microphone mode verified|receive
1|Zoom|8|testAudio|Run Test speaker & microphone.|Test playback heard|receive
1|Zoom|10|video|Video arrow → Blackmagic Design. Enable video.|Moving picture|camera
1|Two-way check|8|out|Unmute on cue. Ask a remote participant to confirm clear speech and live video.|Picture and sound confirmed|send
1|Two-way check|10|back|Ask them to speak back. Recheck LG speaker if silent.|Return audio heard|receive
1|During service|8|show|When showing slides, select HDMI 4 on cue and verify the correct slide in Zoom. Return to camera on cue before preparing private material.|Correct output verified or no slides used|hdmi
2|Closeout|13|end|Wait for the service lead’s closing cue.|No announcement or prayer underway
0|Closeout|13|stop|Select Stop Streaming in OBS. Confirm YouTube has ended. If still live, have the channel operator end it there.|Broadcast ended
0|Closeout|13|replay|Confirm the intended replay opens. Check title and sound.|Correct replay|accidental
0|Closeout|7|clear|Clear presentation when directed.|Slides cleared
1|Closeout|13|leave|If hosting and finished, select End Meeting for All. If continuing, transfer host duties before leaving.|Camera and microphone no longer transmitting
1|Closeout|8|clearW|Clear slides and confirm booth transmission has stopped.|Slides cleared and booth offline
2|Closeout|13|log|Record issues and follow-up. Leave shared equipment as requested by the lead.|Handoff complete`
    .split("\n")
    .map((r) => {
      const [tag, group, page, id, step, result, help = ""] = r.split("|");
      return { tag: +tag, group, page, id, step, result, help };
    });
export const faults =
  `room|11|No sound in sanctuary|Check audio plugs in the usher’s room and choir’s room.|Confirm mixer main level is up. Ask sound operator to test one microphone.|Listen from the seating area.
feedback|11|Feedback · sharp squeal|Move microphone away from speaker and point away from its face.|Ask mixer operator to lower that microphone’s level.|Retest at speaking volume.
stream|11|No sound on stream · room works|Check Scarlett power and input lights during speech.|If dark, ask sound operator to check mixer feed and cables into Scarlett. If active, check connection to Computer 1 and saved Scarlett source in OBS.|Confirm meter response and listen to public playback.
meter|11|OBS meter moves but public stream is silent|Check intended audio channel is unmuted. Listen to the correct event on another device with headphones.|If a test recording has sound but viewer feed does not, ask lead to check streaming audio assignment.|Confirm clear public speech.
echo|11|Echo or doubled speech|Mute booth playback devices. Listen again with headphones.|If echo continues, ask lead to check duplicate audio paths. Keep Scarlett as service source.|Confirm a single clear feed.
send|11|Zoom no sound from room|Left PC → join computer audio and unmute. Select Scarlett 2i2 4th Gen and Noise removal (default).|Run microphone test.|Ask remote participant to confirm.
receive|11|Zoom no sound in booth|Ask remote speaker to unmute. Select LG FHD (Intel(R) Display Audio).|Run speaker test. If successful ask a second participant to speak.|Confirm return speech.
missing|10|Zoom device missing|Check both power switches, Scarlett and Blackmagic indicators and cables. If dark, check supply with the booth lead. Leave controls alone.|Reopen device menu.|Confirm device appears and retest.
tv|12|Black screen · TV or missing PTZ|Check TV power, input and plugs. For one missing camera check power and preview.|If picture works but movement fails, check selected camera on FoMaKo.|Verify expected preview responds.
black|12|Black screen in OBS|Check source, Blackmagic preview, program output and connection to Computer 1.|Before service reopen OBS if the session is stale. Coordinate any live interruption with lead.|Check Monitor 1 then viewer device.
camera|12|Zoom black screen|Check Blackmagic output and connection to Computer 1.|Choose Blackmagic Design and enable video. Coordinate live interruptions with lead.|Verify remote motion.
hand|12|Missing handheld shot · HDMI 5|Keep a working camera on air. Check camera and TX power, HDMI out and wireless link.|Check receiver power and cable from RX to HDMI 5.|Verify movement in input 5 preview.
slides|6|Wrong presentation displays|Check each physical screen before adjusting assignments.|ProPresenter → Screens → Configure Screens. Audience → stage LED. Stage → booth TV.|Check both displays with a recognizable slide.
hdmi|12|HDMI 4 blank or stuck · room sees slides but stream does not|Advance a test slide on Computer 2. Check virtual monitor, splitter power and cable to HDMI 4.|If preview works verify outgoing program selection. Leave working room displays alone.|Check slide changes in OBS or Zoom.
title|12|Wrong title or event|Pause before starting if the event is unclear.|Have the lead correct the YouTube title.|Recheck the public link.
offline|9|Preview works but public link is offline|Check the event and YouTube live status before restarting anything.|If waiting for manual start, confirm correct event and select Go Live there.|Verify actual public link after stream delay.
stopped|12|Stopped broadcast|Check OBS connection and scheduled event. Try resuming the same event first.|If ended, ask lead for a replacement event. Repeat pages 7 and 9.|Verify the link and give it to the team.
pc|12|Frozen PC or glitches|Try simpler symptom checks first.|Coordinate normal restart. Only if completely unresponsive hold power button for forced shutdown. Unsaved work may be lost.|Repeat correct service workflow and verify viewer feed.
early|13|Accidental footage near beginning|Alert lead and stop ongoing unwanted picture or audio.|If lead decides to start over stop stream, create replacement event and repeat checks on pages 7 and 9. Approval required before deleting original recording.|Confirm new link.
late|13|Accidental footage midway or near end|Record start and end timestamps.|After service give timestamps to the lead for review.|Verify YouTube replay after approved edits.`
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
  [200, 2, "System map · video, sound and camera control"],
  [201, 3, "Computer 1 · HP tower below desk"],
  [202, 3, "Computer 2 · Dell XPS on desk"],
  [203, 4, "HDMI splitter above Scarlett 2i2"],
  [204, 5, "Blackmagic switcher"],
  [205, 6, "ProPresenter screen configuration"],
];
