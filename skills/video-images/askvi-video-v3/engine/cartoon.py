"""The free stand-in presenter: a flat cartoon seated in the blue armchair, drawn in the same
frame position as the Higgsfield clip (head top y 360, chin y 700), so every caption, card and
screen lines up when the real clip replaces it. engine.js moves mouth, eyes, brows, head, hand."""

NAVY, BLUE, BLUE_D, BLUE_L = "#1B2A5C", "#2456D6", "#1A44B0", "#2F66E8"


def room(studio):
    if studio:
        return '<rect width="1080" height="1920" fill="#F4F4F6"/><ellipse cx="540" cy="1830" rx="520" ry="46" fill="#DADCE3"/>'
    leaves = "".join(
        f'<ellipse cx="{x}" cy="{y}" rx="34" ry="92" fill="{c}" transform="rotate({r} {x} {y})"/>'
        for x, y, r, c in [(970, 900, -38, "#3F7D4E"), (1030, 860, 8, "#4C9160"), (1060, 960, 48, "#3F7D4E"),
                           (940, 990, -68, "#4C9160"), (1005, 950, -8, "#356B43")])
    return ('<rect width="1080" height="1920" fill="#ECE8E1"/>'
            '<rect x="-20" y="60" width="190" height="1120" rx="10" fill="#FBFAF7" stroke="#D8D2C7" stroke-width="12"/>'
            '<line x1="75" y1="60" x2="75" y2="1180" stroke="#D8D2C7" stroke-width="10"/>'
            '<rect y="1660" width="1080" height="260" fill="#CDB79A"/>'
            + leaves + '<path d="M950 1040 h110 l-18 160 h-74 z" fill="#F7F7F5"/>')


def chair():
    return (f'<rect x="150" y="660" width="780" height="920" rx="150" fill="{BLUE}"/>'
            f'<rect x="195" y="705" width="690" height="800" rx="120" fill="{BLUE_L}"/>'
            f'<rect x="130" y="1400" width="820" height="240" rx="90" fill="{BLUE_D}"/>'
            f'<rect x="70" y="1130" width="200" height="560" rx="95" fill="{BLUE}"/>'
            f'<rect x="810" y="1130" width="200" height="560" rx="95" fill="{BLUE}"/>'
            '<path d="M190 1680 l-30 130 M890 1680 l30 130" stroke="#8A5A34" stroke-width="30" stroke-linecap="round"/>')


def hand(x, y, skin, flip=1):
    fingers = "".join(f'<rect x="{-40 + i * 21}" y="6" width="19" height="62" rx="9.5" fill="{skin}"/>' for i in range(4))
    return (f'<g transform="translate({x} {y}) scale({flip} 1)"><ellipse cx="0" cy="0" rx="48" ry="40" fill="{skin}"/>'
            f'{fingers}<rect x="30" y="-20" width="22" height="60" rx="11" fill="{skin}" transform="rotate(-35 40 0)"/></g>')


def figure(who):
    man = who == "man"
    skin, shade = ("#B97F56", "#A36C45") if man else ("#D29B74", "#BC8560")
    top, top_d = ("#262C3E", "#1B2030") if man else ("#E9DEC9", "#D9CCB2")
    trousers = "#2A2D37"
    legs = (f'<path d="M400 1300 Q330 1440 372 1530 L420 1840 h96 L500 1520 Q540 1440 560 1360 Z" fill="{trousers}"/>'
            f'<path d="M520 1360 Q540 1450 600 1520 L590 1840 h96 L720 1530 Q760 1440 690 1300 Z" fill="#31343F"/>'
            '<ellipse cx="462" cy="1850" rx="72" ry="30" fill="#F2F2F2"/><ellipse cx="646" cy="1850" rx="72" ry="30" fill="#F2F2F2"/>')
    torso = f'<path d="M345 850 Q360 785 470 760 H610 Q720 785 735 850 L712 1330 Q540 1385 368 1330 Z" fill="{top}"/>'
    if man:
        torso += ('<path d="M478 762 L540 1010 L602 762 Z" fill="#FDFDFD"/>'
                  f'<path d="M478 762 L540 1010 L505 1030 L440 800 Z M602 762 L540 1010 L575 1030 L640 800 Z" fill="{top_d}"/>')
    else:
        torso += f'<path d="M540 830 V1330" stroke="{top_d}" stroke-width="8"/>'
    left_arm = (f'<path d="M372 845 Q290 1000 330 1190 Q380 1290 490 1300 L500 1225 Q420 1210 410 1150 Q405 1010 445 905 Z" fill="{top_d}"/>'
                + hand(520, 1262, skin))
    rest = (f'<g id="c-rest"><path d="M708 845 Q790 1000 750 1190 Q700 1290 590 1300 L580 1225 Q660 1210 670 1150 Q675 1010 635 905 Z" fill="{top_d}"/>'
            + hand(560, 1250, skin, -1) + '</g>')
    wave = (f'<g id="c-wave" opacity="0"><path d="M708 845 Q800 990 800 1110 Q790 1180 720 1160 L650 1060 L700 1005 L728 1060 Q722 970 640 905 Z" fill="{top_d}"/>'
            f'<g transform="translate(672 1010) rotate(150)">{hand(0, 0, skin)}</g></g>')
    neck = f'<path d="M492 660 h96 v110 q-48 34 -96 0 z" fill="{shade if man else NAVY}"/>'

    face = f'<ellipse cx="540" cy="540" rx="118" ry="152" fill="{skin}"/>'
    eyes = ""
    for i, x in enumerate((492, 588)):
        eyes += (f'<g class="c-eye"><ellipse cx="{x}" cy="522" rx="21" ry="14" fill="#fff"/>'
                 f'<circle cx="{x}" cy="523" r="11" fill="#3A2416"/><circle cx="{x + 4}" cy="519" r="3.5" fill="#fff"/></g>')
    brows = ('<g id="c-brows"><path d="M464 490 Q492 474 520 488 M560 488 Q588 474 616 490" fill="none" '
             f'stroke="{"#3B2A20" if man else "#4A2E1F"}" stroke-width="{11 if man else 8}" stroke-linecap="round"/></g>')
    nose = f'<path d="M540 530 q-6 40 -20 56 q20 14 40 0" fill="none" stroke="{shade}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>'
    beard = ""
    if man:
        beard = ('<path d="M428 566 Q440 700 540 704 Q640 700 652 566 Q630 640 596 632 Q574 606 540 612 Q506 606 484 632 Q450 640 428 566 Z" fill="#5B5550"/>'
                 '<path d="M492 624 Q540 604 588 624" stroke="#4A4541" stroke-width="12" fill="none" stroke-linecap="round"/>')
    mouth = ('<g id="c-m0"><path d="M504 636 Q540 662 576 636" fill="none" stroke="#8E3B3B" stroke-width="10" stroke-linecap="round"/></g>'
             '<g id="c-m1" opacity="0"><ellipse cx="540" cy="645" rx="24" ry="10" fill="#7A2A2E"/></g>'
             '<g id="c-m2" opacity="0"><ellipse cx="540" cy="648" rx="30" ry="21" fill="#7A2A2E"/><path d="M515 636 q25 -8 50 0 v5 h-50z" fill="#fff"/></g>'
             '<g id="c-m3" opacity="0"><ellipse cx="540" cy="652" rx="38" ry="31" fill="#6B2227"/><path d="M508 634 q32 -14 64 0 v8 h-64z" fill="#fff"/><ellipse cx="540" cy="672" rx="22" ry="9" fill="#C96A6A"/></g>')
    if man:
        behind = ""
        cover = ('<path d="M420 520 Q396 372 540 366 Q690 366 662 522 Q650 440 610 430 Q520 452 462 420 Q430 450 420 520 Z" fill="#2E2B2A"/>'
                 '<path d="M430 500 Q428 458 448 436 M650 500 Q654 458 634 436" stroke="#9A948E" stroke-width="12" fill="none" stroke-linecap="round"/>'
                 f'<ellipse cx="420" cy="548" rx="18" ry="32" fill="{skin}"/><ellipse cx="660" cy="548" rx="18" ry="32" fill="{skin}"/>')
        extra = ""
    else:
        behind = f'<path d="M540 358 Q388 364 392 560 Q388 700 356 806 L724 806 Q692 700 688 560 Q692 364 540 358 Z" fill="{NAVY}"/>'
        cover = ('<path d="M432 505 Q450 408 540 402 Q630 408 648 505 Q612 440 540 436 Q470 440 432 505 Z" fill="#3A2418"/>'
                 f'<path d="M540 362 Q414 366 408 508 Q436 392 540 390 Q644 392 672 508 Q666 366 540 362 Z" fill="{NAVY}"/>'
                 f'<path d="M410 520 Q402 690 484 742 Q540 782 616 740 Q682 690 670 520 Q690 660 735 800 Q640 900 540 905 Q430 890 360 812 Q400 690 410 520 Z" fill="#23346F"/>')
        extra = ('<g fill="none" stroke="#6B7080" stroke-width="5"><rect x="458" y="497" width="70" height="52" rx="18"/>'
                 '<rect x="552" y="497" width="70" height="52" rx="18"/><path d="M528 515 q12 -8 24 0"/></g>')
    head = f'<g id="c-head">{behind if man else ""}{face}{eyes}{brows}{nose}{beard}{mouth}{extra}{cover}</g>'
    back = f'<g id="c-back">{behind}</g>'
    return legs + torso + back + neck + head + left_arm + rest + wave


# ------------------------------------------------------------ the creator look: Dubai studio at sunset
def dubai(day=False):
    """Floor-to-ceiling window over Dubai, by day or at sunset, star on the glass, wood floor."""
    if day:
        return dubai_day()
    towers = [(-20, 860, 90), (255, 760, 80), (345, 905, 70), (420, 690, 62), (600, 800, 90), (705, 640, 66),
              (880, 560, 74), (965, 720, 120)]
    city = "".join(f'<rect x="{x}" y="{y}" width="{w}" height="{1330 - y}" fill="#16225A"/>' for x, y, w in towers)
    lights = "".join(f'<rect x="{x + 12 + (k % 3) * 20}" y="{y + 30 + k * 34}" width="9" height="13" fill="#FCD34D" opacity=".75"/>'
                     for x, y, w in towers for k in range(8) if (x + k * 7) % 3 and 20 + (k % 3) * 20 < w)
    burj = ('<path d="M150 250 L156 380 L170 390 L172 520 L190 530 L192 700 L212 712 L216 930 L240 945 L246 1330 H66 L72 945 '
            'L94 930 L98 712 L118 700 L120 530 L136 520 L140 390 L146 380 Z" fill="#101A48"/>')
    star = ('<g transform="translate(900 430)"><circle r="120" fill="url(#neon)"/>'
            '<path d="M0 -86 C8 -26 26 -8 86 0 C26 8 8 26 0 86 C-8 26 -26 8 -86 0 C-26 -8 -8 -26 0 -86 Z" fill="none" '
            'stroke="#F59E0B" stroke-width="18" stroke-linejoin="round"/>'
            '<path d="M0 -86 C8 -26 26 -8 86 0 C26 8 8 26 0 86 C-8 26 -26 8 -86 0 C-26 -8 -8 -26 0 -86 Z" fill="none" '
            'stroke="#FFF3D1" stroke-width="6" stroke-linejoin="round"/></g>')
    leaves = "".join(f'<ellipse cx="{x}" cy="{y}" rx="30" ry="100" fill="{c}" transform="rotate({r} {x} {y})"/>'
                     for x, y, r, c in [(985, 1010, -34, "#1F6F5B"), (1045, 960, 10, "#2B8A70"), (1075, 1070, 50, "#1F6F5B"),
                                        (955, 1100, -66, "#2B8A70")])
    return ('<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0E1A4A"/>'
            '<stop offset=".38" stop-color="#2F3F9E"/><stop offset=".62" stop-color="#C9608A"/>'
            '<stop offset=".78" stop-color="#F59E0B"/><stop offset="1" stop-color="#FCD34D"/></linearGradient>'
            '<radialGradient id="neon"><stop offset="0" stop-color="#F59E0B" stop-opacity=".6"/>'
            '<stop offset="1" stop-color="#F59E0B" stop-opacity="0"/></radialGradient></defs>'
            '<rect width="1080" height="1920" fill="#0B1437"/><rect width="1080" height="1330" fill="url(#sky)"/>'
            '<circle cx="790" cy="930" r="95" fill="#FFE29A"/>' + burj + city + lights +
            '<path d="M300 0 V1330 M780 0 V1330" stroke="#0B1437" stroke-width="12"/>'
            '<rect y="1318" width="1080" height="602" fill="#0E1840"/><rect y="1318" width="1080" height="14" fill="#F59E0B"/>'
            '<rect y="1650" width="1080" height="270" fill="#3A2A25"/>' + star + leaves +
            '<path d="M960 1150 h110 l-18 170 h-74 z" fill="#E9E4DA"/>')


def dubai_day():
    towers = [(-20, 880, 90), (255, 790, 80), (345, 930, 70), (420, 720, 62), (600, 830, 90), (705, 660, 66),
              (880, 590, 74), (965, 750, 120)]
    city = "".join(f'<rect x="{x}" y="{y}" width="{w}" height="{1330 - y}" rx="6" fill="{"#A9C4EE" if i % 2 else "#8FB0E6"}"/>'
                   for i, (x, y, w) in enumerate(towers))
    glass = "".join(f'<rect x="{x + 10}" y="{y + 26 + k * 42}" width="{w - 20}" height="9" fill="#fff" opacity=".55"/>'
                    for x, y, w in towers for k in range(9))
    burj = ('<path d="M150 300 L156 420 L170 430 L172 550 L190 560 L192 720 L212 732 L216 940 L240 955 L246 1330 H66 L72 955 '
            'L94 940 L98 732 L118 720 L120 560 L136 550 L140 430 L146 420 Z" fill="#7C9FDC"/>')
    cloud = lambda x, y, s: (f'<g transform="translate({x} {y}) scale({s})" fill="#fff" opacity=".92"><circle cx="0" cy="0" r="46"/>'
                             '<circle cx="52" cy="-18" r="62"/><circle cx="118" cy="2" r="48"/><rect x="-10" y="0" width="140" height="48" rx="24"/></g>')
    leaves = "".join(f'<ellipse cx="{x}" cy="{y}" rx="30" ry="100" fill="{c}" transform="rotate({r} {x} {y})"/>'
                     for x, y, r, c in [(985, 1010, -34, "#2F9E78"), (1045, 960, 10, "#43B48C"), (1075, 1070, 50, "#2F9E78"),
                                        (955, 1100, -66, "#43B48C")])
    return ('<defs><linearGradient id="day" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8CC8FF"/>'
            '<stop offset=".55" stop-color="#CFE9FF"/><stop offset="1" stop-color="#FFF1D6"/></linearGradient></defs>'
            '<rect width="1080" height="1330" fill="url(#day)"/><circle cx="180" cy="190" r="190" fill="#fff" opacity=".28"/>'
            + cloud(330, 300, 1.0) + cloud(640, 520, .8) + cloud(-10, 620, .7) + burj + city + glass +
            '<path d="M300 0 V1330 M780 0 V1330" stroke="#fff" stroke-width="16"/>'
            '<rect y="1318" width="1080" height="602" fill="#F4F6FB"/><rect y="1318" width="1080" height="18" fill="#fff"/>'
            '<rect y="1650" width="1080" height="270" fill="#DDBF97"/>' + leaves +
            '<path d="M960 1150 h110 l-18 170 h-74 z" fill="#2563EB"/>')


def mic(floor=False):
    """Podcast microphone on a boom arm, low on the left so it never covers the mouth."""
    return ('<g fill="none" stroke="#141A2C" stroke-width="22" stroke-linecap="round" stroke-linejoin="round">'
            f'<path d="{"M92 1850 L130 1030" if floor else "M-20 1370 L130 1030"} L300 930"/>{"<path d=\'M30 1856 h130\'/>" if floor else ""}</g><circle cx="130" cy="1030" r="26" fill="#2A3350"/>'
            '<g transform="translate(340 900) rotate(58)"><rect x="-52" y="-96" width="104" height="188" rx="52" fill="#1B2238"/>'
            '<rect x="-52" y="-96" width="104" height="104" rx="52" fill="#2C3555"/>'
            '<path d="M-44 -58 h88 M-50 -32 h100 M-50 -6 h100" stroke="#46517A" stroke-width="7"/>'
            '<rect x="-54" y="18" width="108" height="20" rx="8" fill="#F59E0B"/></g>')


def creator():
    """A young male creator: styled hair, short beard, cream overshirt, headphones round the neck."""
    skin, shade, top, top_d, hair = "#C68E64", "#A9734C", "#EFE8DA", "#DDD3C0", "#17120F"
    legs = ('<path d="M400 1300 Q320 1440 366 1530 L416 1840 h102 L502 1520 Q540 1440 562 1360 Z" fill="#232838"/>'
            '<path d="M518 1360 Q540 1450 598 1520 L588 1840 h102 L724 1530 Q770 1440 690 1300 Z" fill="#2B3144"/>'
            '<ellipse cx="462" cy="1850" rx="80" ry="32" fill="#fff"/><ellipse cx="646" cy="1850" rx="80" ry="32" fill="#fff"/>'
            '<path d="M390 1862 h144 M574 1862 h144" stroke="#F59E0B" stroke-width="10" stroke-linecap="round"/>')
    torso = (f'<path d="M334 856 Q352 784 466 756 H614 Q728 784 746 856 L716 1332 Q540 1386 364 1332 Z" fill="{top}"/>'
             '<path d="M470 756 L488 1356 Q540 1364 592 1356 L610 756 Q540 830 470 756 Z" fill="#161B29"/>'
             f'<path d="M470 756 L488 1356 L462 1352 L428 790 Z M610 756 L592 1356 L618 1352 L652 790 Z" fill="{top_d}"/>'
             f'<path d="M372 1040 h66 v86 h-66z M642 1040 h66 v86 h-66z" fill="none" stroke="{top_d}" stroke-width="7"/>')
    left_arm = (f'<path d="M366 850 Q280 1000 322 1196 Q376 1296 490 1302 L500 1222 Q420 1208 408 1148 Q402 1008 446 904 Z" fill="{top_d}"/>'
                + hand(520, 1262, skin))
    rest = (f'<g id="c-rest"><path d="M714 850 Q800 1000 758 1196 Q704 1296 590 1302 L580 1222 Q660 1208 672 1148 Q678 1008 634 904 Z" fill="{top_d}"/>'
            + hand(560, 1250, skin, -1) + '<rect x="600" y="1222" width="30" height="62" rx="10" fill="#111827" transform="rotate(28 615 1253)"/></g>')
    wave = (f'<g id="c-wave" opacity="0"><path d="M714 850 Q806 990 806 1112 Q796 1182 726 1162 L650 1062 L702 1004 L732 1062 Q726 970 640 904 Z" fill="{top_d}"/>'
            f'<g transform="translate(672 1010) rotate(150)">{hand(0, 0, skin)}</g></g>')
    neck = f'<path d="M488 650 h104 v118 q-52 38 -104 0 z" fill="{shade}"/>'
    phones = ('<path d="M462 742 Q438 850 540 872 Q642 850 618 742" fill="none" stroke="#111827" stroke-width="24" stroke-linecap="round"/>'
              '<g transform="rotate(-24 462 800)"><rect x="428" y="762" width="62" height="92" rx="28" fill="#111827"/><circle cx="459" cy="808" r="17" fill="#F59E0B"/></g>'
              '<g transform="rotate(24 618 800)"><rect x="590" y="762" width="62" height="92" rx="28" fill="#111827"/><circle cx="621" cy="808" r="17" fill="#F59E0B"/></g>')
    face = (f'<ellipse cx="420" cy="545" rx="19" ry="33" fill="{skin}"/><ellipse cx="660" cy="545" rx="19" ry="33" fill="{skin}"/>'
            f'<path d="M424 500 Q424 390 540 388 Q656 390 656 500 L650 590 Q634 668 590 692 Q540 714 490 692 Q446 668 430 590 Z" fill="{skin}"/>')
    eyes = "".join(f'<g class="c-eye"><ellipse cx="{x}" cy="522" rx="20" ry="13" fill="#fff"/>'
                   f'<circle cx="{x}" cy="523" r="11" fill="#2A1A10"/><circle cx="{x + 4}" cy="519" r="3.5" fill="#fff"/></g>' for x in (492, 588))
    brows = f'<g id="c-brows"><path d="M462 492 Q490 474 522 490 M558 490 Q590 474 618 492" fill="none" stroke="{hair}" stroke-width="14" stroke-linecap="round"/></g>'
    nose = f'<path d="M540 530 q-6 40 -20 54 q20 14 40 0" fill="none" stroke="{shade}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>'
    beard = ('<path d="M430 556 Q434 660 490 692 Q540 718 590 692 Q646 660 650 556 Q640 622 604 640 Q578 604 540 610 Q502 604 476 640 Q440 622 430 556 Z" fill="#2A211C"/>'
             '<path d="M494 622 Q540 602 586 622" stroke="#2A211C" stroke-width="13" fill="none" stroke-linecap="round"/>')
    mouth = ('<g id="c-m0"><path d="M502 636 Q540 664 578 634" fill="none" stroke="#F4D9C8" stroke-width="11" stroke-linecap="round"/></g>'
             '<g id="c-m1" opacity="0"><ellipse cx="540" cy="645" rx="25" ry="10" fill="#6E252A"/></g>'
             '<g id="c-m2" opacity="0"><ellipse cx="540" cy="648" rx="31" ry="21" fill="#6E252A"/><path d="M515 636 q25 -8 50 0 v5 h-50z" fill="#fff"/></g>'
             '<g id="c-m3" opacity="0"><ellipse cx="540" cy="652" rx="38" ry="30" fill="#601E23"/><path d="M508 635 q32 -14 64 0 v8 h-64z" fill="#fff"/><ellipse cx="540" cy="671" rx="22" ry="9" fill="#C96A6A"/></g>')
    hairs = (f'<g transform="translate(0 70) scale(1 .86)"><path d="M420 530 Q398 430 442 388 Q470 330 560 322 Q650 322 668 372 Q700 372 686 408 Q676 470 660 530 Q656 456 632 430 '
             f'Q560 446 500 420 Q470 436 446 438 Q428 470 420 530 Z" fill="{hair}"/>'
             '<path d="M486 372 Q556 336 640 366 M474 396 Q540 372 612 394" stroke="#3B302A" stroke-width="9" fill="none" stroke-linecap="round"/></g>')
    head = f'<g id="c-head">{face}{eyes}{brows}{nose}{beard}{mouth}{hairs}</g>'
    return (legs + torso + '<g id="c-back"></g>' + neck + head + phones
            + left_arm + rest + wave)


SHADOW = '<ellipse cx="520" cy="1818" rx="500" ry="34" fill="#1E3A8A" opacity=".10"/>'


def svg(who="woman", look="room"):
    """(the set, the person with chair and microphone): two layers, so graphics can sit between them."""
    if look == "askvi":  # the owner's glow backdrop is the only background; the page supplies it
        scene = ""
        place = ' transform="translate(43 230) scale(.92)"'
        front = mic(floor=True)
    elif look.startswith("dubai"):
        scene = dubai(look == "dubai-day")
        # seated lower in the frame, which leaves room for big words behind the head
        place, front = ' transform="translate(43 230) scale(.92)"', mic()
    else:
        scene, place, front = room(look == "studio"), "", ""
    person = creator() if who == "creator" else figure(who)
    open_svg = '<svg id="{0}" width="1080" height="1920" viewBox="0 0 1080 1920" data-layout-ignore>'
    return (open_svg.format("cartoon") + scene + "</svg>",
            open_svg.format("cartoon-front") + f'<g{place}>{SHADOW if look == "askvi" else ""}{chair()}<g id="c-body">{person}</g>{front}</g></svg>')
