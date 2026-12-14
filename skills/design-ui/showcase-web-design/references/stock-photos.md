# Stock photos

Pages are delivered with real stock photographs, not grey boxes, so the design can be judged
as it will look. This file is a library of 206 Unsplash photos. Every ID here was checked to
load and was looked at, so the description matches the picture.

**Use only IDs from this file.** Unsplash IDs cannot be guessed: an invented ID returns a
broken image. If nothing here fits, use the fallback described below.

Contents: How to use a photo, Making stock look like one shoot, Fallbacks, Rules, then the
library by subject.

## How to use a photo

Build the address from the ID and ask the server for the exact crop you need:

```
https://images.unsplash.com/photo-<ID>?auto=format&fit=crop&w=<width>&h=<height>&q=75
```

```html
<figure class="media ratio-portrait zoom">
  <img src="https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=900&h=1125&q=75"
       alt="Doctor talking with a patient" width="900" height="1125" loading="lazy"
       onerror="this.onerror=null;this.src='https://picsum.photos/seed/clinic-1/900/1125'">
</figure>
```

- **Size**: request about twice the displayed width, in the same shape as the frame
  (4:5 portrait: `w=900&h=1125`; 16:9: `w=1600&h=900`; square card: `w=800&h=800`; full-width
  hero: `w=2000&h=1100`). Never load one huge image for a small card.
- **Faces**: for portraits and avatars add `&crop=faces` so the face stays in frame
  (avatar: `w=120&h=120&crop=faces`).
- **Hero image**: no `loading="lazy"`; add `fetchpriority="high"`. Everything below the first
  screen is lazy.
- **Always** set `alt` (what the photo shows, in a few words), `width` and `height`, and the
  `onerror` fallback shown above.
- `.media` keeps a soft gradient behind the image, so the frame still looks finished while
  the photo loads or if it fails.
- Use each photo once per page.

## Making stock look like one shoot

Photos from different photographers clash. Pick **one** treatment and apply it to every
photo on the page (classes are in `base.css`):

| Class on `.media` | Effect | Suits |
|---|---|---|
| `.tone-soft` | slightly lower contrast and saturation | Soft Organic, Photo Editorial, Pastel Product |
| `.tone-warm` | warm, gentle | hospitality, food, wellness |
| `.tone-cool` | cool, crisp | tech, medical, finance |
| `.tone-mono` | black and white | Dark Glass, Industrial Editorial, Mega Type |
| `.tint` | brand-colour wash over a greyscale photo | Shaped Block, Immersive Colour, bold styles |
| `.scrim` | dark gradient from the bottom, for text on photos | any photo with a caption or headline |

Also choose photos that already agree: similar light (all bright, or all moody), similar
distance (do not mix extreme close-ups with wide shots in one row), and the same crop shape
within a row.

## Fallbacks

1. **No fitting photo in the library**: use `https://picsum.photos/seed/<word>-<n>/<w>/<h>`.
   It always loads and looks good, but the subject is random, so use it only for mood
   (backgrounds, gallery fillers), with `.tint` or `.tone-mono` to make it feel intentional.
2. **Close but not exact** (the library has restaurant food but not a specific cuisine, a
   gym but not a specific sport): use the closest photos for atmosphere (the room, the
   table, hands, light) rather than a wrong specific subject, and name the mismatch in the
   hand-over note so the owner knows which photos to replace first.
2b. **Product on a plain background, cut-out people, logos, app screens**: stock cannot supply
   these. Build product and app visuals in HTML/CSS; for cut-outs use a normal photo in a
   strongly shaped frame instead of the pop-out move.
3. **Avatars**: a library portrait with `crop=faces`, or `https://i.pravatar.cc/120?img=<1-70>`.
4. **Offline or blocked images**: the `.media` gradient shows, so nothing looks broken.

## Rules

- These are dummy images for the design. Say so in the hand-over note and list where they
  are, so the owner replaces them with their own photos (or licensed copies saved to the
  project) before launch. Hot-linking is for drafts, not for a live site.
- A stock portrait is not a real person from the business. Next to a named team member or
  reviewer, keep the `.sample` tag on the name so nobody mistakes the face for the real one.
- Match the business honestly: do not show a hospital ward for a one-room clinic or a
  container port for a courier with two vans.
- People in photos should reflect the business's real customers and location where possible.

## People at work, teams, offices

| Photo ID | Shows |
|---|---|
| `1522202176988-66273c2fd55f` | friends or students around a laptop, warm |
| `1522071820081-009f0129c71c` | team working at laptops, busy studio |
| `1552664730-d307ca884978` | woman presenting at a wall of sticky notes |
| `1517245386807-bb43f82c33c4` | meeting close-up, hands and laptop |
| `1556761175-5973dc0f32e7` | startup office with people talking |
| `1542744173-8e7e53415bb0` | team in a bright office watching a presentation |
| `1497366216548-37526070297c` | empty modern office interior, glass and wood |
| `1504384308090-c894fdcc538d` | large open-plan office, dark tones |
| `1519389950473-47ba0277781c` | desk from above with devices |

## Technology, software, data

| Photo ID | Shows |
|---|---|
| `1460925895917-afdab827c52f` | laptop showing analytics |
| `1551288049-bebda4e38f71` | dark dashboard with charts |
| `1498050108023-c5249f4df085` | laptop with code on screen |
| `1501504905252-473c47e087f8` | laptop and notebook on a desk |
| `1516321318423-f06f85e504b3` | hand pointing at a laptop screen |
| `1485827404703-89b55fcc595e` | white humanoid robot |
| `1677442136019-21780ecad995` | abstract blue 3D letter shape (AI) |
| `1451187580459-43490279c0fa` | earth at night from space |
| `1518770660439-4636190af475` | circuit board macro |
| `1550751827-4bd374c3f58b` | glowing teal circuit lines |
| `1611974789855-9c2a0a7236a3` | stock market chart |
| `1558655146-9f40138edfeb` | designer drawing on a tablet |
| `1561070791-2526d30994b5` | colour swatches and UI design prints |

## Health, medical, dental

| Photo ID | Shows |
|---|---|
| `1612349317150-e413f6a5b16d` | male doctor portrait, white coat, arms crossed |
| `1559839734-2b71ea197ec2` | female doctor portrait outdoors |
| `1631217868264-e5b90bb7e133` | doctor talking with a patient |
| `1576091160550-2173dba999ef` | doctor typing, stethoscope on the desk |
| `1519494026892-80bbd2d6fd0d` | bright hospital reception corridor |
| `1538108149393-fbbd81895907` | hospital ward with beds |
| `1576091160399-112ba8d25d1d` | hands holding a phone (health app) |
| `1606811841689-23dfddce3e95` | dentist treating a patient |
| `1629909613654-28e377c37b09` | dental treatment room |
| `1588776814546-1ffcf47267a5` | dental equipment close-up |
| `1587854692152-cbe660dbde88` | pills on an orange background |
| `1551076805-e1869033e561` | clean examination / procedure room |
| `1512678080530-7760d81faba6` | private hospital room with bed and sofa |
| `1516549655169-df83a0774514` | modern operating theatre, empty |
| `1586773860418-d37222d8fce3` | hospital building exterior, brick |
| `1587351021759-3e566b6af7cc` | hospital entrance with emergency signs |
| `1581056771107-24ca5f033842` | doctor talking with a patient in bed |
| `1666214280557-f1b5022eb634` | two doctors discussing a scan on screen |
| `1551190822-a9333d879b1f` | surgeon at work, blue scrubs |
| `1551601651-2a8555f1a136` | two surgeons operating |
| `1504813184591-01572f98c85f` | surgical team in theatre, muted tones |
| `1579684385127-1ef15d508118` | surgical team looking down, seen from below |
| `1582719471384-894fbb16e074` | lab scientist at a microscope |
| `1594824476967-48c8b964273f` | nurse in teal scrubs, arms crossed, smiling |
| `1622253692010-333f2da6031d` | male nurse in blue scrubs with stethoscope |
| `1532938911079-1b06ac7ceec7` | white coat, hand holding a red stethoscope (no face) |
| `1505751172876-fa1923c5c528` | stethoscope on a sheet, black and white |
| `1584982751601-97dcc096659c` | stethoscope on a white background |
| `1530026405186-ed1f139313f8` | anatomical heart model |
| `1584515933487-779824d29309` | two people holding hands (care, support) |
| `1629909615184-74f495363b67` | bright dental surgery with chair |

## Field sports: football, cricket, athletics, swimming, tennis, basketball

| Photo ID | Shows |
|---|---|
| `1526232761682-d26e03ac148e` | coach with a group of young footballers in red kit |
| `1543326727-cf6c39e8f84c` | two footballers competing for the ball in a match |
| `1560272564-c83b66b1ad12` | player striking a football towards goal |
| `1574629810360-7efbbe195018` | football on bright grass, boot beside it |
| `1431324155629-1a6deb1dec8d` | floodlit football pitch at night, wide |
| `1522778119026-d647f0596c20` | football stadium, wide view of the pitch |
| `1624526267942-ab0ff8a3e972` | cricket batter playing a shot |
| `1531415074968-036ba1b575da` | red cricket ball in grass, close-up |
| `1540747913346-19e32dc3e97e` | cricket stadium under floodlights |
| `1461896836934-ffe607ba8211` | sprinter in the blocks on a red track |
| `1552674605-db6ffd4facb5` | runners in silhouette on a road |
| `1530549387789-4c1017266635` | swimmer, butterfly stroke, in a pool |
| `1554068865-24cecd4e34b8` | tennis player on a clay court, from above |
| `1546519638-68e109498ffc` | basketball dropping through the hoop |

## Fitness, physiotherapy, yoga, wellness, spa

| Photo ID | Shows |
|---|---|
| `1571019614242-c5c5dee9f50b` | trainer guiding a client through a floor exercise |
| `1571019613454-1cb2f99b2d8b` | woman doing floor exercise in a studio |
| `1534438327276-14e5300c3a48` | gym with rows of equipment |
| `1517836357463-d25dfeac3438` | weights close-up |
| `1583454110551-21f2fa2afe61` | athlete lifting a barbell |
| `1544367567-0f2fcb009e0b` | yoga pose silhouette at sunset |
| `1506126613408-eca07ce68773` | meditation by water at sunset |
| `1540555700478-4be289fbecef` | spa products and towel |
| `1544161515-4ab6ce6db874` | massage treatment |
| `1600334129128-685c5582fd35` | hot stone massage |

## Food, restaurants, coffee

| Photo ID | Shows |
|---|---|
| `1517248135467-4c7edcad34c4` | dark moody restaurant interior |
| `1555396273-367ea4eb4db5` | industrial-style restaurant interior |
| `1414235077428-338989a2e8c0` | plated dish on a set table |
| `1504674900247-0877df9cc836` | bowls of food from above |
| `1495474472287-4d71bcdd2085` | latte art cups held in hands |
| `1509042239860-f550ce710b93` | coffee cup beside a plant |
| `1556740738-b6a63e27c4df` | cafe counter with a tablet till |
| `1577219491135-ce391730fb2c` | chef plating under copper lamps |
| `1551218808-94e220e084d2` | hands chopping herbs on a board |
| `1559339352-11d035aa65de` | terrace restaurant by the water |
| `1565299624946-b28f40a0ae38` | pizza on a wooden board, from above |
| `1563379926898-05f4575a45d8` | prawn pasta in a black pan, from above |
| `1585937421612-70a008356fbe` | curry bowls with rice, from above |
| `1601050690597-df0568f70950` | samosas with green chilli on a wooden plate |
| `1544025162-d76694265947` | grilled ribs with tomato and sides on a board |
| `1600891964092-4316c288032e` | steak and fries on a white plate |
| `1540189549336-e6e99c3679fe` | salad in a dark bowl, from above |
| `1546069901-ba9599a7e63c` | colourful grain bowl on white |
| `1473093295043-cdd812d0e601` | pasta salad on a white plate |
| `1482049016688-2d3e1b311543` | egg and avocado toast on a dark plate |
| `1567620905732-2d1ec7ab7445` | pancake stack with syrup, dark background |
| `1565958011703-44f9829ba187` | slice of raspberry cake |
| `1551024601-bec78aea704b` | stacked sprinkle doughnuts |

## Retail, fashion, products

| Photo ID | Shows |
|---|---|
| `1441986300917-64674bd600d8` | boutique shop interior |
| `1483985988355-763728e1935b` | woman with shopping bags |
| `1472851294608-062f824d29cc` | open sign on a shop door |
| `1556742049-0cfed4f6a45d` | paying at a shop counter |
| `1563013544-824ae1b704d3` | card payment at a laptop |
| `1558769132-cb1aea458c5e` | neutral clothes on a rail |
| `1445205170230-053b83016050` | clothing rack in a store |
| `1490481651871-ab68de25d43d` | white shirts on hangers |
| `1515886657613-9f3515b0c78f` | fashion model in yellow against blue sky |
| `1523275335684-37898b6baf30` | white smartwatch on white |
| `1505740420928-5e560c06d30e` | black headphones on yellow |
| `1542291026-7eec264c27ff` | red running shoe on red |
| `1491553895911-0055eca6402d` | sneaker on white |
| `1526170375885-4d8ecf77b99f` | instant camera on grey |
| `1572635196237-14b3f281503f` | sunglasses on white |
| `1583394838336-acd977736f90` | grey headphones on white, from above |
| `1553062407-98eeb64c6a62` | navy backpack on a light floor |
| `1602143407151-7111542de6e8` | green steel water bottle on white |
| `1608571423902-eed4a5ad8108` | amber dropper bottle on a pedestal, warm shadows |
| `1581235720704-06d3acfcb36f` | white toy car on yellow |

## Beauty, salon, skincare

| Photo ID | Shows |
|---|---|
| `1560066984-138dadb4c035` | salon interior, black and white |
| `1522337360788-8b13dee7a37e` | woman from behind, long hair, pink background |
| `1596462502278-27bfdc403348` | makeup products flat lay |
| `1556228720-195a672e8a03` | skincare tube on blue |

## Property, architecture, construction, trades

| Photo ID | Shows |
|---|---|
| `1564013799919-ab600027ffc6` | house with pool, daytime |
| `1600596542815-ffad4c1539a9` | modern villa with pool |
| `1600585154340-be6161a56a0c` | modern house at dusk |
| `1512917774080-9991f1c4c750` | white modern house |
| `1576013551627-0cc20b96c2a7` | villa garden with pool |
| `1560518883-ce09059eeffa` | model house and keys |
| `1600566753190-17f0baa2a6c3` | modern timber and black house, street view |
| `1545324418-cc1a3fa10c00` | dark apartment block against the sky |
| `1582407947304-fd86f028f716` | glass apartment towers |
| `1600607687939-ce8a6c25118c` | open-plan living room with grey sofa |
| `1560448204-e02f11c3d0e2` | bright living room with large windows |
| `1560185127-6ed189bf02f4` | living room opening to a kitchen |
| `1502672260266-1c1ef2d93688` | cosy living room with plants and shelves |
| `1493809842364-78817add7ffb` | apartment living room with blue sofa, wood floor |
| `1522708323590-d24dbb6b0267` | small apartment dining and living area |
| `1586023492125-27b2c045efd7` | yellow armchair in a minimal room |
| `1484154218962-a197022b5858` | white kitchen with island and stools |
| `1556909114-f6e7ad7d3136` | couple cooking in a kitchen |
| `1505693416388-ac5ce068fe85` | bedroom with upholstered bed |
| `1560520653-9e0e4c89eb11` | model house on floor plans with a magnifier |
| `1486406146926-c627a92ad1ab` | skyscrapers from below |
| `1487958449943-2429e8be8625` | white modern architecture detail |
| `1449824913935-59a10b8d2000` | city street between towers |
| `1503387762-592deb58ef4e` | architect drawing plans |
| `1581092160562-40aa08e78837` | engineer reviewing blueprints |
| `1504307651254-35680f356dfd` | construction workers on site |
| `1541888946425-d81bb19240f5` | construction site from above |
| `1621905251918-48416bd8575a` | electrician at a panel |
| `1607472586893-edb57bdc0e39` | pipes on a brick wall |
| `1558618666-fcd25c85cd64` | technician working with a tool |
| `1581578731548-c64695cc6952` | cleaner wiping a window |

## Logistics, industry, vehicles

| Photo ID | Shows |
|---|---|
| `1586528116311-ad8dd3c8310d` | warehouse aisles |
| `1494412574643-ff11b0a5c1c3` | container port from above |
| `1578575437130-527eed3abbec` | container ship at port |
| `1601584115197-04ecc0da31d7` | blue truck on the road |
| `1485965120184-e220f721d03e` | white bicycle against a dark wall |
| `1558981806-ec527fa84c39` | motorcyclist on an open road |
| `1492144534655-ae79c964c9d7` | dark sports car |
| `1503376780353-7e6692767b70` | sports car, front three-quarter |

## Education

| Photo ID | Shows |
|---|---|
| `1524178232363-1fb2b075b655` | lecture hall with students |
| `1513258496099-48168024aec0` | student with headphones at a laptop |
| `1427504494785-3a9ca7044f45` | library aisle |
| `1503676260728-1c00da094a0b` | books with an apple on a desk |
| `1577896851231-70ef18881754` | primary classroom, children with hands up |
| `1509062522246-3755977927d7` | teacher and pupils in a classroom, from behind |
| `1588072432836-e10032774350` | young children doing craft at a table |
| `1529390079861-591de354faf5` | boy writing at a school desk |
| `1571260899304-425eee4c7efc` | teenage students in class, one standing with books |
| `1596495578065-6e0763fa1178` | smiling student at a desk |
| `1580582932707-520aed937b7b` | empty classroom with desks and blackboard |
| `1453749024858-4bca89bd9edc` | child drawing, crayons in front |
| `1503454537195-1dcabb73ffb9` | happy child with paint on her face, outdoors |
| `1497633762265-9d179a990aa6` | stack of colourful books |
| `1546410531-bb4caa6b424d` | "Love to learn" pencil sign outside a school |

## Finance, legal

| Photo ID | Shows |
|---|---|
| `1554224155-6726b3ff858f` | paperwork with a calculator |
| `1450101499163-c8848c66ca85` | signing a document |
| `1589829545856-d10d557cf95f` | lady justice statue |

## Travel, hotels

| Photo ID | Shows |
|---|---|
| `1566073771259-6a8506099945` | resort villa with pool |
| `1571896349842-33c89424de2d` | hotel pool at dusk |
| `1582719478250-c89cae4dc85b` | hotel room |
| `1507525428034-b723cf961d3e` | beach and sea |
| `1476514525535-07fb3b4ae5f1` | boat on a mountain lake |

## Events, music

| Photo ID | Shows |
|---|---|
| `1540575467063-178a50c2df87` | conference audience |
| `1505373877841-8d25f7d46678` | conference stage with a screen |
| `1493225457124-a3eb161ffa5f` | singer on stage in smoke |
| `1511671782779-c97d3d27a1d4` | vintage microphone |
| `1470225620780-dba8ba36b745` | DJ in purple light |

## Community, pets, nature

| Photo ID | Shows |
|---|---|
| `1488521787991-ed7bbaae773c` | group of smiling children |
| `1548199973-03cce0bbc87b` | two corgis |
| `1583337130417-3346a1be7dee` | dog in a yellow coat |
| `1416879595882-3373a0480b5b` | scoop of garden soil |

## Portraits (team, reviews, avatars)

| Photo ID | Shows |
|---|---|
| `1507003211169-0a1dd7228f2d` | man, smiling, grey background |
| `1494790108377-be9c29b29330` | woman, smiling, red top |
| `1438761681033-6461ffad8d80` | woman, short hair, blue background |
| `1500648767791-00dcc994a43e` | man, dark hair, grey background |
| `1472099645785-5658abf4ff4e` | man, glasses, grey background |
| `1573496359142-b8d87734a5a2` | businesswoman standing |
| `1560250097-0b93528c311a` | man in suit and glasses |
| `1544005313-94ddf0286df2` | woman, striped top |
| `1534528741775-53994a69daeb` | woman, purple light |
| `1506794778202-cad84cf45f1d` | man, dark background |
| `1580489944761-15a19d654956` | woman, hair in a bun, white background |
