# Staged: Timeline Sort panel frame, rosette corners

`panel-frame-rosette.webp` is the drop-in replacement for `tap-in-order/assets/panel-frame.webp`
(from `/workspace/team-projects/web-games/timeline-sort/rosette-fix/panel-frame.webp`, Oholiab).
It swaps the eight-pointed star in the four corners for a rosette.

Installed in Timeline Sort with the Timeline Rush prod swap on 2 Jan 2027:

    cp shared/themes/staged/panel-frame-rosette.webp tap-in-order/assets/panel-frame.webp

The shared theme reads the frame from `tap-in-order/assets/panel-frame.webp`, so Sort and any page using the base frame pick it up.
Timeline Rush uses its own epic frame (`timeline-rush/art/frame.png`), which already has the rosette.
