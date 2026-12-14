/* Sample data shared by every mobile screen. Same people and figures as the Workspace.
   Totals: 412 leads, 4 bookings in December worth Rs 5.1 Cr, 131 of 412 units available. */
(function () {
  var D = M.data = {};
  D.me = { name: 'Ravi Kumar', role: 'Workspace admin', phone: '+91 98480 55210', email: 'ravi@sunrise.example' };
  D.workspace = { name: 'Sunrise Developers', kind: 'Builder workspace' };
  D.today = 'Sunday, 13 December';
  D.team = ['Ravi Kumar', 'Sneha N.', 'Sanjay Rao', 'Priya M.'];
  D.projects = [
    { name: 'Skyline Towers', loc: 'Gachibowli', units: 192, avail: 58, price: '₹72 L to ₹1.62 Cr', status: 'Active', possession: 'March 2028' },
    { name: 'Green Meadows', loc: 'Kondapur', units: 64, avail: 21, price: '₹1.05 Cr to ₹2.60 Cr', status: 'Active', possession: 'October 2025' },
    { name: 'Lake Vista', loc: 'Narsingi', units: 156, avail: 52, price: '₹68 L to ₹98 L', status: 'Upcoming', possession: 'December 2028' }
  ];
  var L = function (name, stage, score, heat, project, about, source, owner, budget, phone, last) { return { name: name, stage: stage, score: score, heat: heat, project: project, about: about, source: source, owner: owner, budget: budget, phone: '+91 ' + phone, last: last }; };
  D.leads = [
    L('Priya Sharma', 'Visit booked', 86, 'Hot', 'Skyline Towers', '3 BHK, east facing', '99acres', 'Ravi Kumar', '₹95 L to ₹1.1 Cr', '98480 12345', '2 minutes ago'),
    L('Amit Mehta', 'New', 55, 'Warm', 'Green Meadows', '2 BHK, Kondapur', '99acres', 'Sanjay Rao', '₹70 L to ₹80 L', '98490 20934', '3 hours ago'),
    L('Meera Rao', 'Visit booked', 78, 'Hot', 'Skyline Towers', '3 BHK, B-1101', 'WhatsApp', 'Ravi Kumar', '₹1.2 Cr', '90000 71100', 'Today'),
    L('Arjun Reddy', 'Visit done', 61, 'Warm', 'Skyline Towers', 'Liked Tower A, 8th floor', 'Meta ads', 'Sneha N.', '₹78 L', '99890 44120', '6 days ago'),
    L('Rahul Verma', 'Visit done', 72, 'Warm', 'Green Meadows', 'Villa, 4 BHK', 'MagicBricks', 'Sneha N.', '₹2.4 Cr', '98850 90412', 'Yesterday'),
    L('Neha Kapoor', 'New', 48, 'Warm', 'Green Meadows', '2 BHK, Kondapur', 'Instagram', 'Ravi Kumar', '₹80 L', '97010 66231', 'Today'),
    L('Divya Nair', 'New', 52, 'Warm', 'Skyline Towers', '3 BHK, Tower C', 'Meta ads', 'Ravi Kumar', '₹1.4 Cr', '99590 31820', '1 day ago'),
    L('Imran Shaikh', 'Contacted', 33, 'Cold', 'Lake Vista', '2 BHK, Miyapur', '99acres', 'Priya M.', '₹60 L to ₹70 L', '93470 88012', '4 days ago'),
    L('Suresh K.', 'Negotiation', 74, 'Warm', 'Lake Vista', 'L-705, 3 BHK', 'Walk-in', 'Sneha N.', '₹72 L', '98660 22418', 'Today'),
    L('Anita Desai', 'Negotiation', 69, 'Cold', 'Green Meadows', 'Villa 14, counter offer', 'Website', 'Sneha N.', '₹2.3 Cr', '98480 55102', '9 days ago'),
    L('Vikram Singh', 'Booked', 92, 'Hot', 'Green Meadows', 'B-1204', 'Broker', 'Ravi Kumar', '₹1.05 Cr', '99120 40077', '12 Dec'),
    L('Sana Joshi', 'Booked', 88, 'Hot', 'Skyline Towers', 'B-0601, 2 BHK', 'WhatsApp', 'Sanjay Rao', '₹72 L', '98765 30019', '28 Nov')
  ];
  D.lead = function (name) { return D.leads.filter(function (l) { return l.name === name; })[0] || D.leads[0]; };
  D.stages = ['New', 'Contacted', 'Visit booked', 'Visit done', 'Negotiation', 'Booked', 'Lost'];
  D.stageCounts = { New: 22, Contacted: 31, 'Visit booked': 14, 'Visit done': 9, Negotiation: 6, Booked: 4, Lost: 12 };
  D.bookings = [
    { no: 'BK-0010', buyer: 'Vikram Singh', unit: 'B-1204', project: 'Green Meadows', date: '12 Dec 2026', value: '₹1.05 Cr', paid: '₹5 L', next: '₹16 L on 27 Dec', status: 'Booked', pay: 'Part paid' },
    { no: 'BK-0009', buyer: 'Anita Desai', unit: 'Villa 14', project: 'Green Meadows', date: '13 Dec 2026', value: '₹2.24 Cr', paid: 'Nil', next: '₹44.8 L on 28 Dec', status: 'Reserved', pay: 'Not paid' },
    { no: 'BK-0008', buyer: 'Suresh K.', unit: 'L-705', project: 'Lake Vista', date: '12 Dec 2026', value: '₹72 L', paid: '₹1 L', next: 'As per the payment plan', status: 'Reserved', pay: 'Part paid' },
    { no: 'BK-0007', buyer: 'Meera Rao', unit: 'A-1403', project: 'Skyline Towers', date: '12 Dec 2026', value: '₹1.09 Cr', paid: '₹2 L', next: '₹21.8 L on 27 Dec', status: 'Booked', pay: 'Part paid' },
    { no: 'BK-0005', buyer: 'Vikram Nair', unit: 'A-903', project: 'Skyline Towers', date: '14 Nov 2026', value: '₹1.01 Cr', paid: '₹20.2 L', next: '₹10.1 L was due 5 Dec', status: 'Reserved', pay: 'Payment overdue' },
    { no: 'BK-0003', buyer: 'Imran Khan', unit: 'B-1203', project: 'Skyline Towers', date: '19 Oct 2026', value: '₹1.06 Cr', paid: '₹31.8 L', next: '₹10.6 L was due 9 Dec', status: 'Booked', pay: 'Payment overdue' }
  ];
  D.visits = [
    { buyer: 'Neha Kapoor', time: '11:00 am', day: 'Today', project: 'Green Meadows', agent: 'Ravi Kumar', status: 'Booked' },
    { buyer: 'Rahul Verma', time: '5:15 pm', day: 'Today', project: 'Green Meadows', agent: 'Sneha N.', status: 'Pending' },
    { buyer: 'Meera Rao', time: '10:00 am', day: 'Sat, 19 Dec', project: 'Skyline Towers', agent: 'Ravi Kumar', status: 'Booked' },
    { buyer: 'Priya Sharma', time: '3:30 pm', day: 'Sat, 19 Dec', project: 'Skyline Towers', agent: 'Ravi Kumar', status: 'Booked' },
    { buyer: 'Suresh K.', time: '12:00 pm', day: 'Wed, 16 Dec', project: 'Lake Vista', agent: 'Sneha N.', status: 'Booked' }
  ];
  D.tasks = [
    { title: 'Call Priya Sharma', sub: 'Asked for a call', when: 'Today, 12:00 pm', lead: 'Priya Sharma', tag: 'Due' },
    { title: 'Confirm Rahul’s visit', sub: 'Visit at Green Meadows', when: 'Today, 5:15 pm', lead: 'Rahul Verma', tag: 'Due' },
    { title: 'Send Arjun the price', sub: 'Promised yesterday', when: 'Yesterday', lead: 'Arjun Reddy', tag: 'Overdue' },
    { title: 'Reply to Anita’s counter offer', sub: 'Villa 14', when: '10 Dec', lead: 'Anita Desai', tag: 'Overdue' }
  ];
  D.partners = ['Prime Homes Realty', 'Lake Vista Realty', 'Deccan Property Advisors', 'UrbanNest Brokers', 'Keystone Realtors'];
  D.sources = [['99acres', 140, 31, 1], ['Meta ads', 99, 22, 1], ['MagicBricks', 74, 18, 1], ['WhatsApp', 58, 16, 1], ['Walk-in', 41, 9, 0]];
  D.months = [['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], [2.9, 3.7, 3.3, 5.8, 4.2, 5.1]];
})();
