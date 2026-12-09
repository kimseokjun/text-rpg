"""Draw the season 2 sheets at native resolution. Run with Pillow installed."""
import argparse
from dataclasses import dataclass
from itertools import product
from pathlib import Path

from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[2]
OUTLINE = "#2a1e24"
GRAY = ("#e0e0e0", "#a0a0a0", "#606060")
SKIN = ("#f0d0b0", "#d8a880", "#a87858")
STEEL = ("#e1eef3", "#80a8bd", "#476679")
GOLD = "#e7c35c"
BLUE = "#3f6fd1"
ANCHOR = (24, 45)
LAYERS = ("cape", "body", "bottom", "shoes", "top", "face", "hairBack",
          "hair", "head", "weapon", "sub")


@dataclass(frozen=True)
class Pose:
    lean: int
    rise: int
    hand: tuple
    guard: tuple
    rear: tuple
    front: tuple
    direction: tuple
    sway: int = 0

    @property
    def crown(self):
        return 22 + self.lean, 10 + self.rise

    @property
    def shoulder(self):
        return 23 + self.lean, 26 + self.rise

    @property
    def hip(self):
        return 23 + self.lean, 36 + self.rise


# Offsets are relative to the fixed origin. Feet may pass across it during a stride.
POSES = (
    Pose(0, 0, (8, -11), (-8, -12), (-4, 0), (3, 0), (7, -14)),
    Pose(0, -1, (8, -12), (-8, -13), (-4, 0), (3, 0), (7, -14)),
    Pose(1, -1, (6, -13), (-9, -11), (-9, -1), (8, 0), (5, -13), -3),
    Pose(1, -2, (9, -14), (-6, -13), (-3, -5), (2, 0), (5, -13), -2),
    Pose(1, -1, (10, -12), (-5, -14), (7, 0), (-7, -2), (4, -13), -4),
    Pose(1, -2, (7, -12), (-8, -12), (1, 0), (-3, -4), (5, -13), -1),
    Pose(-2, 1, (2, -17), (-9, -13), (-5, 0), (4, 0), (-7, -14), 1),
    Pose(0, -2, (5, -22), (-8, -13), (-6, 0), (5, 0), (2, -15), -2),
    Pose(3, 0, (8, -15), (-5, -11), (-6, 0), (7, 0), (13, -3), -4),
    Pose(2, 1, (9, -10), (-6, -11), (-5, 0), (6, 0), (10, 6), -3),
    Pose(-3, 2, (6, -9), (-10, -15), (-6, 0), (2, 0), (10, -8), 2),
)


def at(origin, offset):
    return tuple(a + b for a, b in zip(origin, offset))


class Pixels:
    def __init__(self, size=48):
        self.image = Image.new("RGBA", (size, size))
        self.draw = ImageDraw.Draw(self.image)

    def poly(self, origin, points, color, edge=OUTLINE):
        self.draw.polygon([at(origin, point) for point in points], fill=color, outline=edge)

    def line(self, origin, points, color, width=1):
        self.draw.line([at(origin, point) for point in points], fill=color, width=width)

    def box(self, origin, bounds, color, edge=None):
        x, y, right, bottom = bounds
        self.draw.rectangle([at(origin, (x, y)), at(origin, (right, bottom))],
                            fill=color, outline=edge)


def limb(pixels, start, end, radius, colors):
    light, mid, dark = colors
    pixels.line(start, [(0, 0), (end[0]-start[0], end[1]-start[1])],
                OUTLINE, 2 * radius + 1)
    pixels.line(start, [(0, 0), (end[0]-start[0], end[1]-start[1])],
                mid, 2 * radius - 1)
    pixels.box(end, (-radius, -1, radius, 1), dark, OUTLINE)
    pixels.box(end, (-1, 0, 0, 0), light)


def character(part, name, frame):
    p = POSES[frame]
    image = Pixels()
    c, s, h = p.crown, p.shoulder, p.hip
    hand, guard, rear, front = (at(ANCHOR, point) for point in
                               (p.hand, p.guard, p.rear, p.front))
    light, mid, dark = GRAY
    if part == "body":
        narrow = int(name == "b")
        h = at(h, (0, -narrow))
        c = at(c, (0, narrow))
        limb(image, at(h, (-3, 0)), at(rear, (0, -3)), 2, SKIN)
        limb(image, at(h, (3, 0)), at(front, (0, -3)), 2, SKIN)
        limb(image, at(s, (-5+narrow, 1)), guard, 2, SKIN)
        image.poly(s, [(-6+narrow, 0), (-3, -3), (4, -3), (6-narrow, 1),
                       (5-narrow, 10-narrow), (-5+narrow, 10-narrow)], SKIN[1])
        limb(image, at(s, (5-narrow, 1)), hand, 2, SKIN)
        image.poly(c, [(-9, 3), (-5, 0), (5, 0), (9, 3), (10, 8),
                       (12, 10), (10, 12), (9, 15), (5, 17), (-4, 17),
                       (-8, 15), (-10, 11), (-10, 6)], SKIN[1])
        image.poly(c, [(-7, 5), (-4, 2), (5, 2), (8, 5), (9, 9),
                       (10, 10), (8, 13), (5, 14), (-3, 14), (-4, 11)], SKIN[0], None)
        image.line(c, [(-8, 12), (-5, 15), (3, 16), (7, 15)], SKIN[2])
        image.box(c, (-7, 9, -5, 11), SKIN[2])
        image.box(c, (-6, 9, -5, 9), SKIN[0])
    elif part == "face":
        if name == "sharp":
            image.line(c, [(1, 7), (4, 8), (6, 8)], OUTLINE)
            image.line(c, [(8, 7), (9, 7)], OUTLINE)
        elif name == "smile":
            image.line(c, [(2, 9), (3, 8), (4, 9)], OUTLINE)
            image.box(c, (8, 8, 8, 9), OUTLINE)
        else:
            image.box(c, (3, 8, 4, 10), OUTLINE)
            image.box(c, (8, 8, 8, 9), OUTLINE)
        if name == "smile":
            image.line(c, [(5, 12), (6, 13), (8, 12)], OUTLINE)
        else:
            image.box(c, (6, 12, 7, 12), OUTLINE)
    elif part == "hair":
        if name == "short":
            shape = [(-11, 9), (-12, 4), (-9, 1), (-10, -1), (-5, -1),
                     (-1, -3), (5, -2), (9, 0), (11, 4), (9, 6),
                     (6, 3), (4, 6), (0, 4), (-2, 8), (-5, 7), (-7, 11)]
        else:
            shape = [(-11, 10), (-12, 4), (-9, 0), (-4, -3), (4, -3),
                     (9, -1), (11, 4), (10, 7), (6, 7), (5, 6), (2, 7),
                     (-2, 7), (-3, 6), (-6, 8), (-7, 12), (-10, 13)]
        image.poly(c, shape, mid)
        image.poly(c, [(-9, 3), (-5, 0), (2, -2), (7, 0), (8, 2),
                       (2, 1), (-3, 2), (-7, 5)], light, None)
        image.line(c, [(-10, 5), (-10, 8), (-8, 10), (-6, 7)], dark)
    elif part == "hairBack":
        tail = p.sway
        if name == "ponytail":
            shape = [(-8, 3), (-13, 2), (-17, 5), (-17, 10),
                     (-16+tail, 17), (-12+tail, 20), (-9+tail, 18),
                     (-12+tail, 14), (-12, 8), (-8, 7)]
        elif name == "long":
            shape = [(-7, 2), (-11, 3), (-12, 10), (-12+tail, 16),
                     (-15+tail, 24), (-13+tail, 27), (-8+tail, 26),
                     (-5+tail, 28), (-3+tail, 24), (-7, 18), (-8, 13), (-6, 9)]
        else:
            shape = [(-7, 1), (-11, 2), (-13, 6), (-13, 14), (-12+tail, 19),
                     (-8+tail, 21), (-5+tail, 19), (-3, 16), (-7, 14), (-7, 10)]
        image.poly(c, shape, mid)
        if name == "ponytail":
            image.line(c, [(-15, 5), (-16, 8), (-15, 12), (-14+tail, 16)], light)
            image.line(c, [(-13, 7), (-13, 11), (-11+tail, 17)], dark)
            image.box(c, (-11, 4, -9, 5), light)
        else:
            image.line(c, [(-11, 6), (-11, 13), (-10+tail, 18)], light)
            image.line(c, [(-9, 9), (-9, 14), (-7+tail, 18)], dark)
    elif part == "top":
        hem = 11 if name == "tunic" else 13
        image.poly(s, [(-8, 0), (-4, -2), (4, -2), (8, 0), (9, 4),
                       (6, 5), (7, hem), (-6, hem), (-6, 5), (-9, 4)], mid)
        image.poly(s, [(-7, 1), (-4, -1), (1, 1), (-1, 5), (-6, 4)], light, None)
        image.poly(s, [(4, 1), (7, 1), (8, 3), (5, 5), (6, hem-1),
                       (2, hem-1), (3, 5)], dark, None)
        if name == "robe":
            image.line(s, [(-3, 0), (1, 4), (0, 11)], light)
            image.line(s, [(4, 1), (2, 4), (2, 11)], light)
        else:
            image.line(s, [(-3, 0), (0, 2), (3, 0)], OUTLINE)
            image.line(s, [(-5, 8), (5, 8)], dark, 2)
            image.box(s, (0, 7, 2, 8), light)
    elif part == "bottom":
        if name == "pants":
            limb(image, at(h, (-3, 0)), at(rear, (0, -4)), 3, GRAY)
            limb(image, at(h, (3, 0)), at(front, (0, -4)), 3, GRAY)
        else:
            swing = p.sway // 2
            image.poly(h, [(-6, -2), (5, -2), (8, 5), (3, 6),
                           (-6+swing, 6), (-9+swing, 4)], mid)
            image.line(h, [(-4, 0), (-5+swing, 4)], light)
            image.line(h, [(4, 0), (6, 4), (0, 5)], dark)
    elif part == "shoes":
        for foot in (rear, front):
            image.poly(foot, [(-3, -5), (2, -5), (3, -3), (5, -2),
                              (5, 0), (-3, 0), (-4, -1)], mid)
            image.line(foot, [(-2, -4), (1, -4), (2, -3)], light)
            image.line(foot, [(-2, -1), (4, -1)], dark)
    elif part == "cape":
        sweep = p.sway
        image.poly(s, [(-6, -2), (3, 0), (-1, 7), (-2+sweep, 14),
                       (-8+sweep, 17), (-17+sweep, 16), (-14+sweep, 8)], mid)
        image.poly(s, [(-6, 0), (-8, 5), (-12+sweep, 14), (-15+sweep, 15),
                       (-13+sweep, 9)], light, None)
        image.line(s, [(-4, 2), (-5, 8), (-6+sweep, 14), (-9+sweep, 16)], dark)
    elif part == "head":
        image.poly(c, [(-13, 11), (-13, 5), (-11, 0), (-7, -4), (0, -5),
                       (6, -4), (10, -1), (12, 4), (9, 5), (7, 2),
                       (1, 1), (-4, 3), (-7, 8), (-7, 13), (-4, 17),
                       (-9, 17)], mid)
        image.line(c, [(-11, 6), (-9, 1), (-6, -2), (0, -4), (5, -3)], light)
        image.line(c, [(-10, 11), (-9, 14), (-7, 16)], dark)
    elif part == "weapon":
        weapon(image, name, hand, p.direction, frame)
    elif part == "sub":
        image.poly(guard, [(-5, -5), (0, -7), (6, -5), (6, 1),
                          (3, 6), (0, 8), (-4, 5), (-6, 1)], STEEL[2])
        image.poly(guard, [(-4, -4), (0, -5), (4, -4), (4, 1),
                          (2, 5), (0, 6), (-3, 3), (-4, 0)], BLUE, STEEL[1])
        image.line(guard, [(0, -2), (0, 2)], GOLD)
        image.line(guard, [(-2, 0), (2, 0)], GOLD)
    return image.image


def weapon(image, name, hand, direction, frame, metal=STEEL, accent=GOLD):
    if name == "bow1":
        draw = (1, 4, 8, 2)[frame-6] if 6 <= frame <= 9 else 2
        image.line(hand, [(-1, -10), (-draw, 0), (-1, 9)], STEEL[0])
        bow = [(-1, -10), (4, -7), (6, -2), (6, 2), (4, 7), (-1, 9)]
        image.line(hand, bow, OUTLINE, 3)
        image.line(hand, bow, GOLD)
        if 6 <= frame <= 8:
            image.line(hand, [(-draw, 0), (11, 0)], STEEL[0])
            image.poly(hand, [(10, -2), (14, 0), (10, 2)], STEEL[1])
        return

    dx, dy = direction
    normal = (-dy, dx)
    scale = max(abs(dx), abs(dy))

    def point(length, width=0):
        return (round((length*dx + width*normal[0])/scale),
                round((length*dy + width*normal[1])/scale))

    tip = min(14, (45-hand[0])*scale//dx) if dx > 0 else 14
    if name == "sword1":
        image.poly(hand, [point(2, -2), point(tip-3, -2), point(tip),
                          point(tip-3, 2), point(2, 2)], metal[1])
        image.line(hand, [point(4), point(tip-2)], metal[0])
        image.line(hand, [point(-4), point(3)], OUTLINE, 3)
        image.line(hand, [point(-3), point(2)], metal[2])
        image.line(hand, [point(2, -3), point(2, 3)], OUTLINE, 3)
        image.line(hand, [point(2, -3), point(2, 3)], accent)
    else:
        length = tip-3 if name == "mace1" else tip-2
        image.line(hand, [point(-5), point(length)], OUTLINE, 3)
        image.line(hand, [point(-4), point(length)], STEEL[2] if name == "mace1" else GOLD)
        end = at(hand, point(length))
        if name == "staff1":
            image.poly(end, [(0, -4), (3, -1), (2, 2), (0, 4), (-3, 1), (-3, -2)], BLUE)
            image.line(end, [(-1, -2), (-2, 0), (0, 1)], STEEL[0])
        else:
            image.poly(end, [(-4, -1), (-2, -2), (-1, -4), (1, -4), (2, -2),
                             (4, -1), (4, 1), (2, 2), (1, 4), (-1, 4),
                             (-2, 2), (-4, 1)], STEEL[1])
            image.box(end, (-1, -2, 1, 0), STEEL[0])
    # The hand layer underneath forms the visible fingers around this opening.
    image.draw.rectangle([at(hand, (-1, 0)), at(hand, (0, 0))], fill=(0, 0, 0, 0))


def composite(parts, frame):
    result = Image.new("RGBA", (48, 48), "#1c1117")
    for layer in LAYERS:
        if layer in parts:
            result.alpha_composite(character(layer, parts[layer], frame))
    return result


def alignment_preview(path):
    parts = dict(body="a", hair="short", top="tunic", weapon="sword1")
    sheet = Image.new("RGBA", (48 * len(POSES), 48))
    for frame in range(len(POSES)):
        sheet.paste(composite(parts, frame), (frame * 48, 0))
    sheet.resize((sheet.width * 8, 384), Image.Resampling.NEAREST).save(path)


def slime(frame):
    image = Pixels()
    center = (24, 45)
    width, height, x = ((15, 17, 0), (16, 15, 0), (17, 12, -2),
                        (13, 24, 4), (16, 14, 3), (17, 11, -3))[frame]
    center = at(center, (x, 0))
    image.poly(center, [(-width, -5), (-width+1, -9), (-8, -height+3),
                       (-3, -height), (4, -height+1), (10, -height+4),
                       (width-1, -8), (width, -4), (width-2, -1),
                       (6, 0), (-8, 0), (-width+2, -2)], "#498f88")
    image.poly(center, [(-width+2, -5), (-5, -4), (4, -2), (width-2, -4),
                       (width-3, -2), (6, -1), (-8, -1), (-width+3, -2)],
               "#285957", None)
    image.line(center, [(-8, -height+5), (-4, -height+2), (1, -height+2)], "#a8e4c3", 2)
    image.box(center, (1, -height//2-2, 2, -height//2), OUTLINE)
    image.box(center, (8, -height//2-2, 9, -height//2), OUTLINE)
    image.line(center, [(4, -height//2+1), (6, -height//2+2), (7, -height//2+1)], OUTLINE)
    return image.image


BONE = ("#fff2ce", "#d4bd92", "#927e68")


def skeleton(frame):
    image = Pixels()
    x, rise = ((0, 0), (0, -1), (-2, 1), (3, -1), (2, 1), (-3, 2))[frame]
    skull, ribs = (21+x, 12+rise), (22+x, 31+rise)
    boot = (27 + (2 if frame == 3 else 0), 45)
    hand = ((32, 34), (32, 33), (25, 26), (32, 28), (33, 36), (29, 36))[frame]
    direction = ((4, -13), (4, -13), (-7, -14), (13, -2), (12, 5), (7, -8))[frame]
    limb(image, at(ribs, (-3, 3)), (18, 43), 2, BONE)
    limb(image, at(ribs, (3, 3)), at(boot, (0, -2)), 2, BONE)
    for foot in ((18, 45), boot):
        image.poly(foot, [(-2, -3), (1, -3), (4, -2), (4, 0), (-3, 0)], BONE[1])
    limb(image, at(ribs, (-5, -2)), (15+x, 35+rise), 2, BONE)
    image.poly(ribs, [(-6, -4), (-4, -6), (5, -6), (7, -2),
                      (4, 0), (4, 2), (2, 5), (-4, 5), (-5, 2)], BONE[2])
    for y in (-3, -1, 1):
        image.line(ribs, [(-4, y), (0, y+1), (4, y)], BONE[0])
    limb(image, at(ribs, (4, -3)), hand, 2, BONE)
    image.poly(skull, [(-10, 5), (-8, 1), (-3, -1), (5, 0), (9, 3),
                       (11, 8), (8, 11), (8, 15), (5, 16), (-3, 16),
                       (-4, 13), (-9, 12), (-11, 8)], BONE[1])
    image.poly(skull, [(-8, 5), (-6, 2), (1, 0), (5, 1), (8, 4),
                       (9, 7), (7, 10), (5, 11), (-4, 10), (-7, 8)], BONE[0], None)
    image.poly(skull, [(-1, 6), (4, 7), (4, 10), (1, 11), (-2, 9)], OUTLINE)
    image.box(skull, (7, 7, 8, 9), OUTLINE)
    image.line(skull, [(-2, 13), (2, 14), (6, 13)], OUTLINE)
    image.box(skull, (1, 12, 1, 13), BONE[2])
    # Use the same weapon geometry with the monster's own hand position.
    weapon(image, "sword1", hand, direction, frame, metal=BONE)
    return image.image


def bone_knight(frame):
    image = Pixels(96)
    x, rise = ((0, 0), (0, -2), (-5, 2), (5, -3), (3, 2), (-5, 4))[frame]
    head, chest = (44+x, 22+rise), (46+x, 56+rise)
    hand = ((65, 66), (65, 64), (53, 46), (67, 56), (68, 70), (58, 73))[frame]
    cloak = "#764962"
    image.poly(chest, [(-15, -7), (3, -8), (5, 9), (1, 21), (-8, 28),
                       (-12, 25), (-20, 28), (-30, 25), (-27, 12)], cloak)
    image.line(chest, [(-16, -1), (-20, 15), (-25, 24)], BONE[1], 2)
    for hip, foot in ((-9, (39, 92)), (10, (57+(4 if frame == 3 else 0), 92))):
        limb(image, at(chest, (hip, 11)), at(foot, (0, -7)), 5, (BONE[0], STEEL[1], STEEL[2]))
        image.poly(foot, [(-6, -9), (3, -9), (5, -5), (9, -3), (9, 0),
                          (-7, 0), (-8, -3)], STEEL[2])
        image.line(foot, [(-5, -6), (2, -6), (5, -3)], STEEL[1])
    image.poly(chest, [(-16, -8), (-10, -13), (11, -13), (17, -7),
                       (14, 12), (8, 16), (-10, 16), (-15, 10)], STEEL[2])
    image.poly(chest, [(-11, -7), (-6, -10), (9, -10), (12, -6),
                       (10, 5), (0, 10), (-9, 5)], STEEL[1])
    image.line(chest, [(-9, -5), (-6, 0), (0, 3), (7, 0), (9, -5)], BONE[0], 2)
    image.line(chest, [(-12, 11), (11, 11)], BONE[1], 2)
    limb(image, at(chest, (13, -3)), hand, 4, (BONE[0], BONE[1], STEEL[2]))
    image.poly(chest, [(9, -10), (16, -14), (22, -10), (21, -3),
                       (16, 1), (10, -3)], STEEL[1])
    image.line(chest, [(12, -8), (16, -11), (20, -9)], BONE[0])
    image.poly(head, [(-15, 11), (-13, 3), (-7, 0), (8, 0), (15, 6),
                      (17, 14), (12, 18), (12, 24), (7, 27), (-5, 26),
                      (-8, 21), (-14, 18)], BONE[1])
    image.poly(head, [(-12, 10), (-7, 5), (7, 5), (13, 9), (14, 14),
                      (9, 18), (8, 23), (-4, 23), (-7, 17)], BONE[0], None)
    image.poly(head, [(-4, 11), (5, 12), (5, 16), (1, 18), (-4, 16)], OUTLINE)
    image.box(head, (10, 12, 12, 15), OUTLINE)
    image.box(head, (1, 14, 3, 14), BONE[1])
    image.line(head, [(-4, 22), (1, 23), (8, 22)], OUTLINE)
    image.poly(head, [(-16, 14), (-18, 7), (-16, 1), (-12, -4), (-7, -6),
                      (4, -7), (11, -5), (16, 0), (17, 7), (14, 9),
                      (6, 6), (-4, 6), (-10, 9), (-12, 16)], STEEL[2])
    image.line(head, [(-14, 6), (-11, 1), (-6, -3), (4, -4), (10, -2)], STEEL[1], 2)
    image.poly(head, [(-11, 0), (-16, -3), (-20, -11), (-17, -10),
                      (-11, -6), (-7, -5)], BONE[1])
    image.poly(head, [(9, -4), (14, -7), (18, -12), (18, -7), (16, -2), (13, 0)], BONE[1])
    shield = at(chest, (-14, 5))
    image.poly(shield, [(-9, -10), (0, -13), (9, -9), (8, 4), (3, 10),
                        (-1, 12), (-7, 7), (-10, 2)], STEEL[1])
    image.poly(shield, [(-7, -8), (0, -10), (6, -7), (5, 4), (-1, 9),
                        (-6, 4), (-7, 0)], cloak)
    image.line(shield, [(0, -5), (0, 4)], BONE[1], 2)
    image.line(shield, [(-3, -2), (3, -2)], BONE[1], 2)
    # Draw the oversized weapon in the same six poses, pivoted on the fist.
    sword = (
        [(0, 1), (3, -22), (8, -30), (11, -21), (6, 2)],
        [(0, 1), (3, -22), (8, -30), (11, -21), (6, 2)],
        [(-2, 1), (-19, -17), (-21, -25), (-12, -22), (3, -3)],
        [(0, -4), (19, -9), (27, -7), (21, -2), (1, 3)],
        [(2, -2), (20, 8), (25, 16), (16, 15), (-1, 3)],
        [(0, -2), (10, -22), (17, -26), (16, -17), (5, 2)],
    )[frame]
    image.poly(hand, sword, STEEL[1])
    image.line(hand, [sword[1], sword[2]], BONE[0], 2)
    image.line(hand, [(-3, -2), (7, 2)], BONE[1], 2)
    image.box(hand, (-2, 0, 2, 3), BONE[1], OUTLINE)
    return image.image


PARTS = {
    "body": ("a", "b"),
    "face": ("basic", "smile", "sharp"),
    "hair": ("short", "bang"),
    "hairBack": ("bob", "ponytail", "long"),
    "top": ("tunic", "robe"),
    "bottom": ("pants", "skirt"),
    "shoes": ("boots",),
    "cape": ("basic",),
    "head": ("hood",),
    "weapon": ("sword1", "staff1", "bow1", "mace1"),
    "sub": ("shield1",),
}
MONSTERS = {"slime": (48, slime), "skeleton": (48, skeleton), "boneKnight": (96, bone_knight)}


def save_sheet(path, size, frames):
    sheet = Image.new("RGBA", (size * len(frames), size))
    for index, frame in enumerate(frames):
        sheet.paste(frame, (index * size, 0))
    path.parent.mkdir(parents=True, exist_ok=True)
    sheet.save(path, optimize=True)


def preview(path):
    zoom = 8
    cell = 48 * zoom
    gutter = 20
    label = 18
    frames = (0, 2, 8)
    styles = (("short", None), ("bang", "bob"), ("bang", "ponytail"))
    sheet = Image.new("RGB", (gutter * 3 + cell * 6, gutter * 2 + (cell + label) * 6), "#251820")
    draw = ImageDraw.Draw(sheet)
    for column, body in enumerate(("a", "b")):
        x = gutter + column * (cell * 3 + gutter)
        for row, ((hair, back), top) in enumerate(product(styles, ("tunic", "robe"))):
            y = gutter + row * (cell + label)
            parts = dict(body=body, hair=hair, top=top, shoes="boots",
                         face="basic" if top == "tunic" else "smile",
                         bottom="pants" if top == "tunic" else "skirt",
                         weapon="sword1" if top == "tunic" else "staff1")
            if back:
                parts["hairBack"] = back
            for offset, (frame, action) in enumerate(zip(frames, ("idle", "run", "atk"))):
                left = x + offset * cell
                tile = composite(parts, frame).resize((cell, cell), Image.Resampling.NEAREST)
                sheet.paste(tile, (left, y + label))
                draw.text((left + 8, y + 2),
                          f"{body.upper()} / {back or hair} / {top} / {action}", fill=GOLD)
    path.parent.mkdir(parents=True, exist_ok=True)
    sheet.save(path, optimize=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--alignment-preview", type=Path)
    args = parser.parse_args()
    if args.alignment_preview:
        alignment_preview(args.alignment_preview)
        return
    target = ROOT / "public/sprites/px"
    for part, names in PARTS.items():
        for name in names:
            save_sheet(target / part / f"{name}.png", 48,
                       [character(part, name, frame) for frame in range(len(POSES))])
    for name, (size, draw) in MONSTERS.items():
        save_sheet(target / "mon" / f"{name}.png", size,
                   [draw(frame) for frame in range(6)])
    preview(ROOT / "docs/art/px_preview.png")


if __name__ == "__main__":
    main()
