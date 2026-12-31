# Astrian inhabited workspace — Next Launcher interaction study
Date: 2026-12-31. Research sources are public documentation, contemporary review and AOSP implementation references. No proprietary APK or source was copied. The user has identified Next Launcher as the experience standard, not a request to clone its brand.

## Recovered interaction principles
Next Launcher 3D Shell (GO Launcher team/GOMO) was a proprietary product, not the AOSP launcher. Archived feature descriptions document mixable theme elements, adjustable icon angle/size/label, gesture batch editing, floating elements, animated page previews and multi-row docks. The Next Manual listed task-specific help for home screens, dock, drawer, folders and gestures. Contemporary review documents a rotatable dock exposing favorites, screen overview and add/configure functions; long press on an icon reveals editing operations. Historical descriptions disagree on overlapping icons creating folders, so that particular operation is not asserted across versions. The independent AOSP Workspace source demonstrates a concrete overlap/drop folder-creation mechanism, and FolderAnimationManager demonstrates continuity from folder preview to expanded folder. Adopt behavioral ideas, not proprietary assets or code.

References:
- Official Next Launcher demonstration (2013): https://www.youtube.com/watch?v=88mjYORVVRc
- Archived developer description (2014): https://droid-library.blogspot.com/2014/05/next-launcher-3d-shell.html
- Contemporary Android User review: https://www.android-user.de/die-neuen-laucher-teil-2-next-launcher-3d/
- Manual listing: https://phoneky.com/android-themes/?id=x1x25485
- Product license listing: https://alternativeto.net/software/next-launcher-3d-shell/about/
- AOSP Workspace implementation: https://android.googlesource.com/platform/packages/apps/Launcher3/+/master/src/com/android/launcher3/Workspace.java
- AOSP pinned folder animation implementation: https://android.googlesource.com/platform/packages/apps/Launcher3/+/90a54e7375526395ef5d64783682b692d5242243/src/com/android/launcher3/folder/FolderAnimationManager.java
- AOSP pinned drag controller: https://android.googlesource.com/platform/packages/apps/Launcher3/+/bb3af5d904586d8f3165cc10e52e7e445e19ea46/src/com/android/launcher3/dragndrop/DragController.java
- AOSP license/build reference: https://android.googlesource.com/platform/packages/apps/Launcher3/+/3d0661292c/Android.bp
- AOSP workspace export/import: https://source.android.com/docs/core/display/home-screen-data

## Implemented candidate
The existing spatial launcher is reparented into the initial workspace as a nonmodal surface. The learner may directly read, look up meanings, journal, search an instrument, navigate nested folders, or open optional guidance. A home action returns to the environment, while a resume action returns to the last instrument without resetting research state. Long press plus drop supports grouping two sibling instrument shortcuts or moving into a folder; edge drops reorder. Explicit edit controls remain as accessible alternatives. Arrangement undo restores immutable prior layout snapshots. Labels do not alter instrument identity. Mix backdrop, icon finish, glyph size and transition independently; valid appearance settings and shortcut labels are included in the exported layout. No automatic cross-session storage or global publishing. Raw gesture samples do not enter the layout model. Previous ATC candidate remains intact.

## Next research and release acceptance
The goal is a responsive environment rather than a mandatory wizard. Verify with five previously unfamiliar users, without coaching, on actual phones in portrait and landscape and on a desktop:
1. Read an initial verse and understand a selected Hebrew word's gloss vs complete translation.
2. Find and prepare a letter-pattern investigation without understanding the acronym ELS beforehand.
3. Make a folder, move or rename a shortcut, undo and restore a layout.
4. Leave for an instrument, return home and resume without losing research.
5. Find help only when desired; independently turn off motion and use accessible non-gesture controls.

Record completion, first meaningful result time, wrong turns, accidental activations, recovery, and unsolicited confusion. Proposed initial gates (not measured outcomes): at least four of five complete core reading and finding tasks without coaching; no lost research, trapped interaction, involuntary gesture-only feature, or accidental destructive edit. Test 30/60fps frame pacing and input latency on the actual device rather than asserting premium fluidity from CSS. Distinguish pure layout tests, browser simulation and physical touch behavior. No automatic user telemetry; obtain informed consent before recording observed task metrics.

Subsequent work: coordinate continuity from the selected folder preview to child instruments, user-owned multi-page scene positioning and resizing, responsive wallpaper layer, swipable multipurpose dock, contextual Apprentice that proposes rather than autonomously runs investigations, and opt-in layout library. Keep research semantics and evidence separate from UI motion. Preserve accessible static alternatives and existing January release candidate. No claim of functional parity or paid-release readiness.
