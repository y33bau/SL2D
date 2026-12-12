# Kat Pokutnik HD — arkusze ruchu

Do każdego arkusza dołącz `art_src/hd/bohater/wzor.png`, wspólny prompt i opis odpowiedniej litery. Zapisuj jako `art_src/hd/bohater/bohater_A.png` itd. A–E odpowiadają 40 klatkom HERO w game.js. F jest osobnym projektem dla planowanego wiru.

## Wspólny prompt

Paint an HD hand-painted 2D game animation sheet of the attached character. Preserve the exact silhouette, proportions, chipped steel plates, thorn crown, wax drips, slit helm, torn red cape, tabard cross, rope, single candle lantern, small bell and broad square-ended sword. Crisp fine oil brushwork, warm light from upper right, plum shadows, no pixelation. Strict side view, movement to screen right. Use real transparent alpha. No floor, shadow, scenery, text, lines, numbers, trails, effects or duplicates inside a cell.

Canvas 1536 by 1024, exactly four equal columns and two equal rows. Eight separate full-body poses in reading order. Each cell 384 by 512, body axis x=192, ground y=460, standing height 224 including helmet. Keep constant scale, preserve margins around cape and sword. Keep grounded feet planted during contact. Let cloth and suspended objects lag behind the torso. Make each pose distinct. Keep both hands on the hilt during attacks.

## A — spoczynek i bieg

Top row, breathing loop. Match reference with blade resting vertically, inhale lifting shoulders, crest with cape drifting left, exhale settling back. Bottom row, fast run loop with sword carried low forward. Right foot contact, low passing pose, left foot contact, high passing pose. Alternate legs clearly.

## B — pierwsze dwa ciosy

Top row, descending cut. High windup, forward diagonal acceleration, full forward extension through chest height, low finish. Bottom row, rising return cut from the preceding finish. Low coil, rising diagonal drive, high extension, recoil behind the shoulder. Show clear blade angles.

## C — trzeci cios i atak w powietrzu

Top row, heavy finisher. Deep windup behind head, overhead drive, strong forward downward strike, low bent-knee recovery. Bottom row, airborne slash. Knees raised with blade behind, forward swing, descending blade below feet, near vertical downward finish. Keep the pelvis stable, allow blade below the foot line within the cell.

## D — unik, skok i parowanie

Top row, forward roll. Crouch and tuck, rotate onto shoulder, back on ground with boots overhead, rise on one knee facing right. Keep sword close and cape following the rotation. Bottom row, four separate poses. Rising jump, falling with cape lifting, compact ready guard, sharp outward deflection with raised blade.

## E — trafienie, modlitwa i śmierć

Top row, recoil backward on impact, regain balance, lower onto one knee, kneel with bowed helm and hands resting on sword. Bottom row, continuous collapse. Stagger, knees buckle, fall onto side, settle motionless with cape pooling and sword lying beside body. Keep all props within cell. No gore.

## F — atak wirowy

One eight-frame continuous turn around the vertical body axis. Coiled right profile, turn away, back view, far three-quarter, left profile, near three-quarter, front view, return to right-facing finish. Follow the rotating shoulders with the extended blade. Foreshorten it in depth, trail the cape behind the rotation. Keep the pivot centered and the planted boot on the baseline.

## Kontrola przed wdrożeniem

Sprawdź położenie stóp i osi tułowia, kompletność sylwetek, ciągłość ruchu i kolejność klatek. W C sprawdź obecne przesunięcia klatek 22 i 23. Zachowaj układ atlasu gry i skalę 56 jednostek. F wymaga osobnego mapowania i mechaniki.
