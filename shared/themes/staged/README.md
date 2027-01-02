# Staged: Timeline Sort panel frame, rosette corners

`panel-frame-rosette.webp` is the drop-in replacement for `tap-in-order/assets/panel-frame.webp`
(from `/workspace/team-projects/web-games/timeline-sort/rosette-fix/panel-frame.webp`, Oholiab).
It swaps the eight-pointed star in the four corners for a rosette.

It is staged here, not installed. Live Timeline Sort is unchanged.
It ships only with the Timeline Rush prod swap, after the team approves it:

    cp shared/themes/staged/panel-frame-rosette.webp tap-in-order/assets/panel-frame.webp

The shared theme reads the frame from `tap-in-order/assets/panel-frame.webp`, so Sort and any page using the base frame pick it up.
Timeline Rush preview uses its own epic frame (`timeline-rush-next/art/frame.png`), which already has the rosette.
