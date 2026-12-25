export const WEDDING_DAYS = [
  {
    id: 'day-1',
    dayLabel: 'Day 1 · Morning',
    shortDate: '30 Jan',
    weekday: 'Saturday',
    fullDate: 'Saturday, 30th January 2027',
    title: 'Manglik Prasang',
    subtitle: 'Ganesh Sthapana & Mandap Muhrat',
    vibe: 'Invoking the divine,\nembracing a beautiful beginning.',
    venueName: 'Suryahans 40-41, Gayatri Nagar',
    venueAddress: 'Near Govindrao Park, Ajwa Road, Vadodara, Gujarat',
    mapsUrl: 'https://maps.app.goo.gl/XmsdHucq8Va4ef8o8',
    mealNote: 'Followed by Lunch\nAt Suvidhaa Banquet',
    events: [
      {
        id: 'ganesh-sthapana',
        name: 'Ganesh Sthapana',
        time: '9:15 AM',
        icon: 'ganesh',
        note: 'Welcoming Vighnaharta to bless every step ahead',
      },
      {
        id: 'mandap-muhrat',
        name: 'Mandap Muhrat',
        time: '10:00 AM',
        icon: 'mandap',
        note: 'First pillars raised in prayers, rituals & family joy',
      },
      {
        id: 'day1-lunch',
        name: 'Followed by Lunch',
        time: 'At Suvidhaa Banquet',
        badgeType: 'location',
        badgeMapsUrl:
          'https://www.google.com/maps/dir/?api=1&destination=Suvidhaa+Banquet+Zavernagar+Waghodiya+Road+Vadodara',
        icon: 'dinner',
        note: '2nd Floor, Zavernagar, Waghodiya Road, Vadodara',
      },
    ],
    calendar: {
      title: "Mahima & Dhruv's Wedding — Manglik Prasang (Ganesh Sthapana & Mandap Muhrat)",
      startUtc: '20270130T034500Z', // 9:15 AM IST
      endUtc: '20270130T083000Z', // 2:00 PM IST
      timeSummary: '9:15 AM – 2:00 PM IST',
      location: 'Suryahans 40-41, Gayatri Nagar, Near Govindrao Park, Ajwa Road, Vadodara, Gujarat',
      description:
        "Manglik Prasang (Mahima & Dhruv's Shubh Vivah)\nInvoking the divine, embracing a beautiful beginning.\n\nSchedule:\n• Ganesh Sthapana: 9:15 AM\n• Mandap Muhrat: 10:00 AM\n• Followed by Lunch at Suvidhaa Banquet (2nd Floor, Zavernagar, Waghodiya Road, Vadodara)\n\nVenue: Suryahans 40-41, Gayatri Nagar, Near Govindrao Park, Ajwa Road, Vadodara.\nWith best compliments from Shukla Family",
      icsFilename: 'Mahima-Dhruv-Manglik-Prasang.ics',
    },
  },
  {
    id: 'day-2',
    dayLabel: 'Day 1 · Evening',
    shortDate: '30 Jan',
    weekday: 'Saturday',
    fullDate: 'Saturday, 30th January 2027',
    title: 'Mehendi Rasam',
    subtitle: 'Mehendi & Dinner',
    vibe: 'Where henna meets heritage and\nTraditions bloom into celebration.',
    venueName: 'Suvidhaa Banquet',
    venueAddress: '2nd Floor, Zavernagar, Waghodiya Road, Vadodara, Gujarat',
    mapsUrl:
      'https://www.google.com/maps/dir/?api=1&destination=Suvidhaa+Banquet+Zavernagar+Waghodiya+Road+Vadodara',
    events: [
      {
        id: 'mehendi',
        name: 'Mehendi',
        time: '4:00 PM',
        icon: 'mehendi',
        note: 'Intricate bridal swirls, folk tunes & fragrant palms',
      },
      {
        id: 'day2-dinner',
        name: 'Followed by Dinner',
        time: 'After Mehendi',
        icon: 'dinner',
        note: 'Savoring festive flavors under warm emerald lights',
      },
    ],
    calendar: {
      title: "Mahima & Dhruv's Wedding — Mehendi Rasam",
      startUtc: '20270130T103000Z', // 4:00 PM IST
      endUtc: '20270130T170000Z', // 10:30 PM IST
      timeSummary: '4:00 PM – 10:30 PM IST',
      location: 'Suvidhaa Banquet, 2nd Floor, Zavernagar, Waghodiya Road, Vadodara, Gujarat',
      description:
        "Mehendi Rasam (Mahima & Dhruv's Shubh Vivah)\nWhere henna meets heritage and Traditions bloom into celebration.\n\nSchedule:\n• Mehendi: 4:00 PM\n• Followed by Dinner\n\nVenue: Suvidhaa Banquet, 2nd Floor, Zavernagar, Waghodiya Road, Vadodara.",
      icsFilename: 'Mahima-Dhruv-Mehendi-Rasam.ics',
    },
  },
  {
    id: 'day-3',
    dayLabel: 'Day 2',
    shortDate: '31 Jan',
    weekday: 'Sunday',
    fullDate: 'Sunday, 31st January 2027',
    title: 'Shubh Mangal Aarambh',
    subtitle: 'Grahshanti & Haldi',
    vibe: 'Sacred prayers and a celebration in hues of sunshine.',
    venueName: 'Aatithya Banquet',
    venueAddress: '2nd Floor, The JV Translife, Near Nizampura Bus Station, Vadodara, Gujarat',
    mapsUrl:
      'https://www.google.com/maps/dir/?api=1&destination=Aatithya+Banquet+The+JV+Translife+Nizampura+Bus+Station+Vadodara',
    events: [
      {
        id: 'grahshanti',
        name: 'Grahshanti',
        time: '9:30 AM',
        icon: 'kalash',
        note: 'Vedic chants invoking peace, grace & good fortune',
      },
      {
        id: 'haldi',
        name: 'Haldi',
        time: '11:30 AM',
        icon: 'haldi',
        note: 'Marigold petals, turmeric laughter & sunlit blessings',
      },
      {
        id: 'day3-lunch',
        name: 'Followed by Lunch',
        time: 'After Haldi',
        icon: 'dinner',
        note: 'A cheerful afternoon spread brimming with warmth',
      },
    ],
    calendar: {
      title: "Mahima & Dhruv's Wedding — Shubh Mangal Aarambh (Grahshanti & Haldi)",
      startUtc: '20270131T040000Z', // 9:30 AM IST
      endUtc: '20270131T093000Z', // 3:00 PM IST
      timeSummary: '9:30 AM – 3:00 PM IST',
      location: 'Aatithya Banquet, 2nd Floor, The JV Translife, Near Nizampura Bus Station, Vadodara, Gujarat',
      description:
        "Shubh Mangal Aarambh (Mahima & Dhruv's Shubh Vivah)\nSacred prayers and a celebration in hues of sunshine.\n\nSchedule:\n• Grahshanti: 9:30 AM\n• Haldi: 11:30 AM\n• Followed by Lunch\n\nVenue: Aatithya Banquet, 2nd Floor, The JV Translife, Near Nizampura Bus Station, Vadodara.\nWith best compliments from Jha & Pathak Family",
      icsFilename: 'Mahima-Dhruv-Shubh-Mangal-Aarambh.ics',
    },
  },
  {
    id: 'day-4',
    dayLabel: 'Day 3',
    shortDate: '1 Feb',
    weekday: 'Monday',
    fullDate: 'Monday, 1st February 2027',
    title: 'Sangeet Soirée',
    subtitle: 'Music, Dance & Celebration',
    vibe: 'An evening of rhythm, revelry and togetherness.',
    venueName: 'Gulmohar Garden & Banquet',
    venueAddress: 'Before Nalanda International School, Sevasi, Vadodara, Gujarat',
    mapsUrl:
      'https://www.google.com/maps/dir/?api=1&destination=Gulmohar+Garden+and+Banquet+Nalanda+International+School+Sevasi+Vadodara',
    events: [
      {
        id: 'sangeet',
        name: 'Sangeet',
        time: '7:00 PM Onwards',
        icon: 'music',
        note: 'Twirling lehengas, live beats & memories on the dance floor',
      },
      {
        id: 'day4-dinner',
        name: 'Followed by Dinner',
        time: 'Evening Feast',
        icon: 'dinner',
        note: 'Starlit dining and toasts to forever together',
      },
    ],
    calendar: {
      title: "Mahima & Dhruv's Wedding — Sangeet Soirée",
      startUtc: '20270201T133000Z', // 7:00 PM IST
      endUtc: '20270201T173000Z', // 11:00 PM IST
      timeSummary: '7:00 PM – 11:00 PM IST',
      location: 'Gulmohar Garden & Banquet, Before Nalanda International School, Sevasi, Vadodara, Gujarat',
      description:
        "Sangeet Soirée (Mahima & Dhruv's Shubh Vivah)\nAn evening of rhythm, revelry and togetherness.\n\nSchedule:\n• Sangeet: 7:00 PM Onwards\n• Followed by Dinner\n\nVenue: Gulmohar Garden & Banquet, Before Nalanda International School, Sevasi, Vadodara.",
      icsFilename: 'Mahima-Dhruv-Sangeet-Soiree.ics',
    },
  },
  {
    id: 'day-5',
    dayLabel: 'Day 4',
    shortDate: '2 Feb',
    weekday: 'Tuesday',
    fullDate: 'Tuesday, 2nd February 2027',
    title: 'Shubh Vivah',
    subtitle: 'Jaan Swagat & Hast Melap',
    vibe: 'Join us as we celebrate the beautiful union of two souls, bounded by love, blessed by tradition and united for a lifetime.',
    venueName: 'Lilleria Banquet & Garden',
    venueAddress: 'Sama Savli Road, Vadodara, Gujarat',
    mapsUrl:
      'https://www.google.com/maps/dir/?api=1&destination=Lilleria+Banquet+and+Garden+Sama+Savli+Road+Vadodara',
    showCoupleHeader: true,
    events: [
      {
        id: 'jaan-swagat',
        name: 'Jaan Swagat',
        time: '6:00 PM',
        icon: 'reception',
        note: 'Dhol rhythms, floral showers & a royal welcome to Dhruv',
      },
      {
        id: 'hast-melap',
        name: 'Hast Melap',
        time: '7:30 PM',
        icon: 'hastmelap',
        note: 'Seven sacred promises as two souls become one',
      },
      {
        id: 'day5-dinner',
        name: 'Followed by Dinner',
        time: 'Wedding Feast',
        icon: 'dinner',
        note: "A royal banquet celebrating Mahima & Dhruv's new chapter",
      },
    ],
    calendar: {
      title: "Mahima & Dhruv's Shubh Vivah — Jaan Swagat & Hast Melap",
      startUtc: '20270202T123000Z', // 6:00 PM IST
      endUtc: '20270202T173000Z', // 11:00 PM IST
      timeSummary: '6:00 PM – 11:00 PM IST',
      location: 'Lilleria Banquet & Garden, Sama Savli Road, Vadodara, Gujarat',
      description:
        "Shubh Vivah (Mahima & Dhruv)\nJoin us as we celebrate the beautiful union of two souls, bounded by love, blessed by tradition and united for a lifetime.\n\nSchedule:\n• Jaan Swagat: 6:00 PM\n• Hast Melap: 7:30 PM\n• Followed by Dinner\n\nVenue: Lilleria Banquet & Garden, Sama Savli Road, Vadodara.\nWith love and best wishes from Nutan and Hiren Shukla, Sheetal and Amit Shukla, Ami and Hiten Shukla — On behalf of Shukla Family",
      icsFilename: 'Mahima-Dhruv-Shubh-Vivah.ics',
    },
  },
];
