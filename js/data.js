window.MH_DATA = {
  modules: [
    {
      id: 'meter-at',
      title: 'Meter Arus Terus (AT)',
      unit: '1.0',
      icon: '⚡',
      description: 'Prinsip asas, binaan, dan kendalian Meter Arus Terus (AT) termasuk GBMK.',
      officialTopic: true,
      enrichment: false,
      toolIds: ['meter-voltan-at', 'meter-arus-at', 'meter-ohm'],
      lessons: [
        {
          id: 'm1-l1',
          title: 'Asas Meter Arus Terus',
          objectives: ['Selepas selesai topik ini, anda boleh menerangkan binaan dan operasi GBMK.'],
          content: '<h3>Pengenalan GBMK</h3><p>Gerakan Gelung Bergerak Magnet Kekal (GBMK) ialah asas kepada meter arus terus.</p>',
          keyPoints: ['GBMK menggunakan medan magnet kekal', 'Pesongan penunjuk berkadar terus dengan arus']
        }
      ],
      cloMapping: ['CLO1']
    },
    {
      id: 'multimeter',
      title: 'Multimeter Analog & Digital',
      unit: '1.0',
      icon: '🎛️',
      description: 'Pengenalan dan perbandingan antara multimeter analog dan digital.',
      officialTopic: true,
      enrichment: false,
      toolIds: ['multimeter-analog', 'multimeter-digital'],
      lessons: [
        {
          id: 'm2-l1',
          title: 'Fungsi Multimeter',
          objectives: ['Selepas selesai topik ini, anda boleh menggunakan multimeter untuk mengukur V, I, dan R.'],
          content: '<h3>Multimeter</h3><p>Alat pelbagai fungsi untuk mengukur voltan (Voltage), arus (Current), dan rintangan (Resistance).</p>',
          keyPoints: ['Pilih julat yang betul', 'Pemerhatian ralat paralaks pada meter analog']
        }
      ],
      cloMapping: ['CLO2']
    },
    {
      id: 'ralat-pengukuran',
      title: 'Ralat & Kualiti Pengukuran',
      unit: '1.0',
      icon: '📏',
      description: 'Konsep ralat, kejituan, kepersisan, dan peleraian dalam pengukuran.',
      officialTopic: true,
      enrichment: false,
      toolIds: [],
      lessons: [
        {
          id: 'm3-l1',
          title: 'Jenis Ralat',
          objectives: ['Selepas selesai topik ini, anda boleh mengira ralat mutlak dan relatif.'],
          content: '<h3>Kualiti Pengukuran</h3><p>Memahami Kejituan (Accuracy), Kepersisan (Precision), dan Peleraian (Resolution).</p>',
          keyPoints: ['Ralat Sistematik vs Rawak', 'Angka bererti (Significant figures)']
        }
      ],
      cloMapping: ['CLO1']
    },
    {
      id: 'osiloskop',
      title: 'Osiloskop',
      unit: '2.0',
      icon: '📺',
      description: 'Fungsi dan penggunaan osiloskop analog dan digital.',
      officialTopic: true,
      enrichment: false,
      toolIds: ['osiloskop-analog', 'osiloskop-digital'],
      lessons: [
        {
          id: 'm4-l1',
          title: 'Kawalan Asas Osiloskop',
          objectives: ['Selepas selesai topik ini, anda boleh melaraskan kawalan osiloskop.'],
          content: '<h3>Fungsi Osiloskop</h3><p>Digunakan untuk memaparkan bentuk gelombang elektrik.</p>',
          keyPoints: ['Kawalan Menegak (Vertical)', 'Kawalan Mendatar (Horizontal)', 'Picu (Trigger)']
        }
      ],
      cloMapping: ['CLO2']
    },
    {
      id: 'penjana-isyarat',
      title: 'Penjana Isyarat',
      unit: '2.0',
      icon: '📻',
      description: 'Kawalan dan penggunaan penjana isyarat.',
      officialTopic: true,
      enrichment: false,
      toolIds: ['penjana-isyarat'],
      lessons: [
        {
          id: 'm5-l1',
          title: 'Panel Hadapan',
          objectives: ['Selepas selesai topik ini, anda boleh menetapkan penjana isyarat.'],
          content: '<h3>Penjana Isyarat</h3><p>Alat yang menjana isyarat elektrik pelbagai bentuk dan frekuensi.</p>',
          keyPoints: ['Kumpulan Kawalan', 'Sumber Isyarat']
        }
      ],
      cloMapping: ['CLO2']
    },
    {
      id: 'tetimbang-wheatstone',
      title: 'Tetimbang Arus Terus',
      unit: '3.0',
      icon: '⚖️',
      description: 'Konsep dan litar Tetimbang Wheatstone.',
      officialTopic: true,
      enrichment: false,
      toolIds: ['tetimbang-wheatstone'],
      lessons: [
        {
          id: 'm6-l1',
          title: 'Konsep Keseimbangan',
          objectives: ['Selepas selesai topik ini, anda boleh mengira rintangan tidak diketahui.'],
          content: '<h3>Tetimbang Wheatstone</h3><p>Litar untuk mengukur rintangan yang tidak diketahui.</p>',
          keyPoints: ['Syarat Nol (Null condition)', 'Formula: Rx = R3 × R2 / R1']
        }
      ],
      cloMapping: ['CLO3']
    },
    {
      id: 'meter-tenaga',
      title: 'Meter Tenaga & Clamp Meter',
      unit: '4.0',
      icon: '🔌',
      description: 'Prinsip meter kuasa, meter kilowatt jam, dan clamp meter.',
      officialTopic: true,
      enrichment: false,
      toolIds: ['wattmeter-analog', 'wattmeter-digital', 'kwj-meter', 'clamp-meter'],
      lessons: [
        {
          id: 'm7-l1',
          title: 'Meter Kuasa',
          objectives: ['Selepas selesai topik ini, anda boleh menerangkan prinsip meter kuasa.'],
          content: '<h3>Wattmeter & Clamp Meter</h3><p>Mengukur kuasa elektrik dan arus tanpa memotong wayar.</p>',
          keyPoints: ['Meter kWj (kWh meter)', 'Meter Pengapit (Clamp meter)']
        }
      ],
      cloMapping: ['CLO2']
    },
    {
      id: 'lcr-meter',
      title: 'LCR Meter',
      unit: 'Pengayaan',
      icon: '🔬',
      description: 'Pengukuran R, L, dan C menggunakan LCR meter.',
      officialTopic: false,
      enrichment: true,
      toolIds: ['lcr-meter'],
      lessons: [
        {
          id: 'm8-l1',
          title: 'Asas LCR Meter',
          objectives: ['Selepas selesai topik ini, anda boleh menggunakan LCR meter.'],
          content: '<h3>LCR Meter</h3><p>Alat khusus untuk mengukur Induktans (L), Kapasitans (C), dan Rintangan (R).</p>',
          keyPoints: ['Terminal asas', 'Pilihan frekuensi']
        }
      ],
      cloMapping: ['CLO2']
    }
  ],
  tools: [
    {
      id: 'meter-voltan-at',
      name: 'Meter Voltan AT',
      nameEn: 'DC Voltmeter',
      category: 'meter-at',
      moduleId: 'meter-at',
      officialTopic: true,
      enrichment: false,
      description: 'Alat untuk mengukur beza keupayaan atau voltan dalam litar arus terus.',
      whatItMeasures: 'Voltan (Voltage) Arus Terus',
      whenToUse: 'Digunakan untuk menguji voltan punca atau voltan merentasi komponen (susunan selari).',
      measuredQuantities: ['Voltan (Voltage)'],
      parts: [
        { id: 'p1', name: 'Skala (Scale)', function: 'Menunjukkan nilai bacaan', x: 50, y: 30 },
        { id: 'p2', name: 'Penunjuk (Pointer)', function: 'Menunjukkan nilai semasa', x: 50, y: 50 },
        { id: 'p3', name: 'Terminal Positif', function: 'Sambungan ke positif sumber', x: 30, y: 80 },
        { id: 'p4', name: 'Terminal Negatif', function: 'Sambungan ke negatif sumber', x: 70, y: 80 }
      ],
      usage: 'Sambung secara selari merentasi komponen.',
      safety: ['Perhatikan kekutuban (polarity) yang betul', 'Pilih julat lebih tinggi daripada voltan dijangka'],
      commonMistakes: ['Menyambung secara siri (merujuk kepada litar)', 'Kekutuban terbalik'],
      difficulty: 'easy',
      icon: 'V',
      svgColor: '#2563eb'
    },
    {
      id: 'meter-arus-at',
      name: 'Meter Arus AT',
      nameEn: 'DC Ammeter',
      category: 'meter-at',
      moduleId: 'meter-at',
      officialTopic: true,
      enrichment: false,
      description: 'Alat untuk mengukur arus yang mengalir dalam litar arus terus.',
      whatItMeasures: 'Arus (Current) Arus Terus',
      whenToUse: 'Digunakan untuk mengukur arus dalam cabang litar (susunan siri).',
      measuredQuantities: ['Arus (Current)'],
      parts: [
        { id: 'p1', name: 'Skala (Scale)', function: 'Menunjukkan nilai bacaan', x: 50, y: 30 },
        { id: 'p2', name: 'Terminal Positif', function: 'Sambungan positif', x: 30, y: 80 },
        { id: 'p3', name: 'Terminal Negatif', function: 'Sambungan negatif', x: 70, y: 80 }
      ],
      usage: 'Sambung secara siri dalam litar.',
      safety: ['Mesti disambung siri, JANGAN sekali-kali sambung selari', 'Perhatikan kekutuban'],
      commonMistakes: ['Menyambung secara selari (menyebabkan litar pintas meter)'],
      difficulty: 'medium',
      icon: 'A',
      svgColor: '#ef4444'
    },
    {
      id: 'meter-ohm',
      name: 'Meter Ohm',
      nameEn: 'Ohmmeter',
      category: 'meter-at',
      moduleId: 'meter-at',
      officialTopic: true,
      enrichment: false,
      description: 'Alat untuk mengukur rintangan atau ujian keterusan (continuity).',
      whatItMeasures: 'Rintangan (Resistance)',
      whenToUse: 'Digunakan untuk menguji nilai rintangan perintang atau memeriksa keterusan litar/wayar.',
      measuredQuantities: ['Rintangan (Resistance)'],
      parts: [
        { id: 'p1', name: 'Skala Ohm', function: 'Membaca nilai rintangan', x: 50, y: 20 },
        { id: 'p2', name: 'Pelaras Sifar (Zero Adjust)', function: 'Menentukur ke sifar', x: 50, y: 70 },
        { id: 'p3', name: 'Prob (Probes)', function: 'Menyambung kepada perintang', x: 50, y: 90 }
      ],
      usage: 'Litar mesti dimatikan sebelum mengukur rintangan.',
      safety: ['Pastikan tiada bekalan kuasa dalam litar yang diukur'],
      commonMistakes: ['Mengukur rintangan semasa litar 'hidup' (ON)'],
      difficulty: 'easy',
      icon: 'Ω',
      svgColor: '#10b981'
    },
    {
      id: 'multimeter-analog',
      name: 'Multimeter Analog',
      nameEn: 'Analog Multimeter',
      category: 'multimeter',
      moduleId: 'multimeter',
      officialTopic: true,
      enrichment: false,
      description: 'Multimeter dengan penunjuk analog yang boleh mengukur V, I, dan R.',
      whatItMeasures: 'Voltan, Arus, Rintangan',
      whenToUse: 'Apabila memerlukan bacaan cepat yang berubah atau untuk penyelesaian masalah asas.',
      measuredQuantities: ['Voltan (Voltage)', 'Arus (Current)', 'Rintangan (Resistance)'],
      parts: [
        { id: 'p1', name: 'Skala Cermin (Mirror Scale)', function: 'Mengurangkan ralat paralaks', x: 50, y: 20 },
        { id: 'p2', name: 'Penunjuk (Pointer)', function: 'Menunjukkan nilai', x: 50, y: 40 },
        { id: 'p3', name: 'Pelaras Sifar Ohm (Zero Ohm Adjust)', function: 'Kalibrasi rintangan sifar', x: 20, y: 60 },
        { id: 'p4', name: 'Pemilih Julat (Range Selector)', function: 'Pilih fungsi dan julat', x: 50, y: 75 },
        { id: 'p5', name: 'Terminal COM', function: 'Terminal lazim (hitam)', x: 30, y: 90 },
        { id: 'p6', name: 'Terminal V/Ω/mA', function: 'Terminal ukuran (merah)', x: 70, y: 90 }
      ],
      usage: 'Pilih julat tertinggi dahulu jika nilai tidak diketahui.',
      safety: ['Sentiasa pastikan julat adalah betul', 'Amati ralat paralaks semasa mengambil bacaan'],
      commonMistakes: ['Lupa menentukur sifar (zero adjust) sebelum mengukur rintangan', 'Ralat paralaks'],
      difficulty: 'medium',
      icon: '🎛️',
      svgColor: '#f59e0b'
    },
    {
      id: 'multimeter-digital',
      name: 'Multimeter Digital',
      nameEn: 'Digital Multimeter (DMM)',
      category: 'multimeter',
      moduleId: 'multimeter',
      officialTopic: true,
      enrichment: false,
      description: 'Multimeter yang memaparkan nilai dalam bentuk digit/nombor untuk bacaan yang lebih jitu.',
      whatItMeasures: 'Voltan, Arus, Rintangan, dan lain-lain',
      whenToUse: 'Apabila bacaan tepat (kejituan tinggi) diperlukan.',
      measuredQuantities: ['Voltan (Voltage)', 'Arus (Current)', 'Rintangan (Resistance)', 'Keterusan (Continuity)'],
      parts: [
        { id: 'p1', name: 'Paparan LCD (LCD Display)', function: 'Memaparkan nilai berangka', x: 50, y: 20 },
        { id: 'p2', name: 'Pemilih Fungsi (Function Selector)', function: 'Memilih kuantiti untuk diukur', x: 50, y: 55 },
        { id: 'p3', name: 'Butang Tahan (Hold Button)', function: 'Membekukan nilai di skrin', x: 20, y: 50 },
        { id: 'p4', name: 'Terminal 10A', function: 'Untuk arus tinggi', x: 20, y: 85 },
        { id: 'p5', name: 'Terminal V/Ω', function: 'Terminal ukuran', x: 50, y: 85 },
        { id: 'p6', name: 'Terminal COM', function: 'Terminal negatif/tanah', x: 80, y: 85 }
      ],
      usage: 'Pilih tetapan, sambung prob ke terminal yang betul.',
      safety: ['Tukar prob ke terminal berbeza apabila menukar dari ukur Voltan ke ukur Arus 10A'],
      commonMistakes: ['Meninggalkan prob pada terminal arus semasa cuba mengukur voltan (menyebabkan litar pintas)'],
      difficulty: 'easy',
      icon: '📱',
      svgColor: '#3b82f6'
    },
    {
      id: 'osiloskop-analog',
      name: 'Osiloskop Analog',
      nameEn: 'Analog Oscilloscope',
      category: 'osiloskop',
      moduleId: 'osiloskop',
      officialTopic: true,
      enrichment: false,
      description: 'Alat menggunakan Tiub Sinar Katod (CRT) untuk memaparkan bentuk gelombang elektrik yang pantas secara langsung.',
      whatItMeasures: 'Voltan berbanding Masa (Voltage vs Time)',
      whenToUse: 'Untuk melihat rupa isyarat AC, mengukur Vp, Vpp, dan tempoh.',
      measuredQuantities: ['Voltan Puncak (Peak Voltage)', 'Frekuensi (Frequency)', 'Tempoh (Period)'],
      parts: [
        { id: 'p1', name: 'Skrin CRT', function: 'Paparan bentuk gelombang', x: 30, y: 40 },
        { id: 'p2', name: 'Volts/Div (Kawalan Menegak)', function: 'Kawal saiz isyarat (amplitude)', x: 70, y: 30 },
        { id: 'p3', name: 'Time/Div (Kawalan Mendatar)', function: 'Kawal paksi masa', x: 70, y: 50 },
        { id: 'p4', name: 'Trigger Controls', function: 'Menstabilkan gelombang', x: 85, y: 40 },
        { id: 'p5', name: 'CH1 / CH2 Input BNC', function: 'Sambungan probe', x: 70, y: 80 }
      ],
      usage: 'Guna tombol Volts/Div dan Time/Div untuk menyesuaikan paparan gelombang di skrin.',
      safety: ['JANGAN halakan keamatan (intensity) terlalu tinggi untuk tempoh lama - boleh rosakkan fosfor skrin'],
      commonMistakes: ['Isyarat bergerak (tidak stabil) kerana tetapan Picu (Trigger) yang salah'],
      difficulty: 'hard',
      icon: '📺',
      svgColor: '#8b5cf6'
    },
    {
      id: 'osiloskop-digital',
      name: 'Osiloskop Digital',
      nameEn: 'Digital Storage Oscilloscope (DSO)',
      category: 'osiloskop',
      moduleId: 'osiloskop',
      officialTopic: true,
      enrichment: false,
      description: 'Osiloskop yang menukar isyarat analog kepada digital untuk pemprosesan, memori, dan fungsi automatik.',
      whatItMeasures: 'Voltan berbanding Masa (Digital)',
      whenToUse: 'Sama seperti analog tetapi mempunyai kemampuan menangkap (capture) dan fungsi "Measure" automatik.',
      measuredQuantities: ['Voltan (Voltage)', 'Frekuensi (Frequency)', 'Tempoh (Period)'],
      parts: [
        { id: 'p1', name: 'Paparan LCD/TFT', function: 'Paparan warna dan menu digital', x: 40, y: 40 },
        { id: 'p2', name: 'Butang AutoSet', function: 'Melaras secara automatik', x: 85, y: 15 },
        { id: 'p3', name: 'Menu/Measure', function: 'Kiraan matematik', x: 85, y: 30 },
        { id: 'p4', name: 'Volts/Div & Time/Div Knobs', function: 'Kawalan paksi utama', x: 75, y: 60 }
      ],
      usage: 'Gunakan AutoSet untuk pandangan asas, kemudian gunakan Measure untuk dapatkan bacaan.',
      safety: ['Hati-hati dengan had voltan probe (biasanya CAT II 300V)'],
      commonMistakes: ['Bergantung 100% pada AutoSet tanpa memahami skala Volts/Div dan Time/Div'],
      difficulty: 'medium',
      icon: '💻',
      svgColor: '#6366f1'
    },
    {
      id: 'penjana-isyarat',
      name: 'Penjana Isyarat',
      nameEn: 'Signal Generator',
      category: 'penjana-isyarat',
      moduleId: 'penjana-isyarat',
      officialTopic: true,
      enrichment: false,
      description: 'Menjana pelbagai jenis gelombang elektrik (sinus, segiempat, segitiga) untuk menguji litar.',
      whatItMeasures: 'Menjana Isyarat, bukan mengukur.',
      whenToUse: 'Apabila litar memerlukan isyarat input (contohnya ujian penguat/amplifier).',
      measuredQuantities: [],
      parts: [
        { id: 'p1', name: 'Pemilih Gelombang (Waveform Selector)', function: 'Pilih sinus, segiempat, segitiga', x: 50, y: 30 },
        { id: 'p2', name: 'Dail Frekuensi (Frequency Dial)', function: 'Kawal frekuensi', x: 30, y: 50 },
        { id: 'p3', name: 'Tombol Amplitud (Amplitude Knob)', function: 'Kawal kekuatan (Vpp)', x: 70, y: 50 },
        { id: 'p4', name: 'DC Offset', function: 'Tambah voltan AT ke isyarat', x: 70, y: 70 },
        { id: 'p5', name: 'Output BNC', function: 'Keluaran isyarat', x: 50, y: 80 }
      ],
      usage: 'Tetapkan gelombang, frekuensi dan amplitud sebelum disambungkan ke litar.',
      safety: ['Pastikan amplitud bermula dari sifar sebelum dihidupkan untuk mengelakkan kejutan ke atas komponen sensitif'],
      commonMistakes: ['Lupa menekan butang Output ON/OFF (menyebabkan tiada isyarat keluar walau tetapan betul)'],
      difficulty: 'medium',
      icon: '📻',
      svgColor: '#14b8a6'
    },
    {
      id: 'tetimbang-wheatstone',
      name: 'Tetimbang Wheatstone',
      nameEn: 'Wheatstone Bridge',
      category: 'jambatan',
      moduleId: 'tetimbang-wheatstone',
      officialTopic: true,
      enrichment: false,
      description: 'Litar jambatan untuk mengukur rintangan yang tidak diketahui (Rx) dengan sangat tepat menggunakan kaedah nol (null).',
      whatItMeasures: 'Rintangan Tak Diketahui (Rx)',
      whenToUse: 'Untuk kejituan yang sangat tinggi berbanding menggunakan meter Ohm biasa.',
      measuredQuantities: ['Rintangan (Resistance)'],
      parts: [
        { id: 'p1', name: 'Galvanometer', function: 'Penunjuk keseimbangan', x: 50, y: 50 },
        { id: 'p2', name: 'Lengan Nisbah (R1, R2)', function: 'Rintangan tetap (nisbah)', x: 30, y: 30 },
        { id: 'p3', name: 'Rintangan Boleh Laras (R3)', function: 'Dilaras sehingga seimbang', x: 70, y: 30 },
        { id: 'p4', name: 'Terminal Rx', function: 'Penyambungan perintang diuji', x: 70, y: 70 },
        { id: 'p5', name: 'Bekalan Kuasa (Vs)', function: 'Punca tenaga jambatan', x: 30, y: 70 }
      ],
      usage: 'Laras R3 sehingga galvanometer menunjuk kepada sifar (0). Kira dengan formula Rx = (R2/R1) × R3.',
      safety: ['Gunakan suis tekan-tutup (push button) seketika untuk mengelak kerosakan Galvanometer'],
      commonMistakes: ['Membiarkan suis ditekan lama ketika arus sangat tidak seimbang (mengakibatkan jarum galvanometer bengkok)'],
      difficulty: 'hard',
      icon: '⚖️',
      svgColor: '#9333ea'
    },
    {
      id: 'wattmeter-analog',
      name: 'Wattmeter Analog',
      nameEn: 'Analog Wattmeter',
      category: 'kuasa',
      moduleId: 'meter-tenaga',
      officialTopic: true,
      enrichment: false,
      description: 'Alat mengukur kuasa sebenar (real power) dalam litar elektrik menggunakan gegelung arus dan gegelung voltan.',
      whatItMeasures: 'Kuasa Sebenar (Watts)',
      whenToUse: 'Mengukur kuasa pada beban elektrik.',
      measuredQuantities: ['Kuasa (Power)'],
      parts: [
        { id: 'p1', name: 'Skala Watt', function: 'Bacaan kuasa', x: 50, y: 30 },
        { id: 'p2', name: 'Terminal Gegelung Arus (Current Coil)', function: 'Sambungan siri', x: 30, y: 80 },
        { id: 'p3', name: 'Terminal Gegelung Voltan (Voltage Coil)', function: 'Sambungan selari', x: 70, y: 80 }
      ],
      usage: 'Gegelung Arus mesti disambung bersiri dengan beban, Gegelung Voltan berselari dengan beban.',
      safety: ['Jangan lebihkan had maksimum arus dan voltan wattmeter'],
      commonMistakes: ['Menukar sambungan gegelung arus dan gegelung voltan (boleh membakar gegelung arus)'],
      difficulty: 'hard',
      icon: '⚡',
      svgColor: '#f97316'
    },
    {
      id: 'wattmeter-digital',
      name: 'Wattmeter Digital',
      nameEn: 'Digital Wattmeter',
      category: 'kuasa',
      moduleId: 'meter-tenaga',
      officialTopic: true,
      enrichment: false,
      description: 'Versi digital yang lebih mudah digunakan untuk mengukur penggunaan kuasa, V, I, dan Faktor Kuasa (Power Factor).',
      whatItMeasures: 'Kuasa Sebenar, Ketara (Apparent), Faktor Kuasa',
      whenToUse: 'Digunakan sebagai plug-in monitor kuasa rumah atau makmal moden.',
      measuredQuantities: ['Kuasa (Power)', 'Faktor Kuasa (Power Factor)'],
      parts: [
        { id: 'p1', name: 'Paparan Digital', function: 'Tunjuk nilai Kuasa', x: 50, y: 30 },
        { id: 'p2', name: 'Palam Input/Output (Plug/Socket)', function: 'Laluan kuasa', x: 50, y: 70 },
        { id: 'p3', name: 'Butang Fungsi', function: 'Tukar paparan', x: 50, y: 90 }
      ],
      usage: 'Pasangkan pada soket, kemudian beban dipasangkan pada wattmeter.',
      safety: ['Semak had watt meter ini dengan spesifikasi beban (contoh pemanas air mungkin melebihi had)'],
      commonMistakes: ['Membaca bacaan Kuasa Ketara (VA) dengan anggapan ia Kuasa Sebenar (W)'],
      difficulty: 'easy',
      icon: '🔌',
      svgColor: '#0ea5e9'
    },
    {
      id: 'kwj-meter',
      name: 'Meter Kilowatt Jam',
      nameEn: 'kWh Meter',
      category: 'tenaga',
      moduleId: 'meter-tenaga',
      officialTopic: true,
      enrichment: false,
      description: 'Meter yang digunakan oleh pihak utiliti (cth. TNB) untuk mengira penggunaan tenaga elektrik rumah.',
      whatItMeasures: 'Tenaga Elektrik (Energy)',
      whenToUse: 'Dipasang kekal di premis untuk bil bulanan.',
      measuredQuantities: ['Tenaga (Energy - kWh)'],
      parts: [
        { id: 'p1', name: 'Cakera Aluminium (Aluminum Disc)', function: 'Berputar ikut jumlah arus', x: 50, y: 50 },
        { id: 'p2', name: 'Dail Nombor (Register)', function: 'Catat jumlah unit kWh', x: 50, y: 30 }
      ],
      usage: 'Bacaan terkini tolak bacaan bulan lepas untuk mendapat unit digunakan.',
      safety: ['Pengguna tidak dibenarkan mengubah atau membuka meter utiliti, ia bahaya dan menyalahi undang-undang'],
      commonMistakes: ['Keliru antara kW (Kuasa) dan kWh (Tenaga)'],
      difficulty: 'medium',
      icon: '🏢',
      svgColor: '#64748b'
    },
    {
      id: 'clamp-meter',
      name: 'Meter Pengapit',
      nameEn: 'Clamp Meter',
      category: 'arus-au',
      moduleId: 'meter-tenaga',
      officialTopic: true,
      enrichment: false,
      description: 'Meter untuk mengukur arus ulang alik (AC) tinggi tanpa perlu memotong wayar.',
      whatItMeasures: 'Arus AC (menggunakan kearuhan elektromagnet)',
      whenToUse: 'Bila arus terlalu tinggi untuk multimeter atau bila wayar tidak boleh dipotong.',
      measuredQuantities: ['Arus (Current) AC'],
      parts: [
        { id: 'p1', name: 'Rahang/Pengapit (Jaw)', function: 'Mengapit wayar tunggal', x: 50, y: 20 },
        { id: 'p2', name: 'Pemicu (Trigger)', function: 'Membuka rahang', x: 20, y: 50 },
        { id: 'p3', name: 'Paparan LCD', function: 'Tunjuk bacaan', x: 50, y: 70 },
        { id: 'p4', name: 'Pemilih Fungsi', function: 'Pilih julat arus', x: 50, y: 50 }
      ],
      usage: 'Buka rahang, kapit SATU wayar hidup (Live) SAHAJA. Baca skrin.',
      safety: ['JANGAN kapit kedua-dua wayar (Live dan Neutral) serentak - medan elektromagnet akan terbatal (bacaan sifar)'],
      commonMistakes: ['Mengapit keseluruhan kabel elektrik (tiga teras). Bacaan akan menunjukkan 0A.'],
      difficulty: 'easy',
      icon: '🗜️',
      svgColor: '#059669'
    },
    {
      id: 'lcr-meter',
      name: 'LCR Meter',
      nameEn: 'LCR Meter',
      category: 'lcr',
      moduleId: 'lcr-meter',
      officialTopic: false,
      enrichment: true,
      description: 'Alat khusus untuk mengukur komponen pasif: Induktans (L), Kapasitans (C), dan Rintangan (R) dengan pelbagai frekuensi.',
      whatItMeasures: 'Induktans (H), Kapasitans (F), Rintangan (Ω)',
      whenToUse: 'Digunakan untuk menguji nilai kapasitor, induktor, dan kehilangan kualiti (Q/D factor).',
      measuredQuantities: ['Kapasitans (Capacitance)', 'Induktans (Inductance)', 'Rintangan (Resistance)'],
      parts: [
        { id: 'p1', name: 'Paparan Utama', function: 'Bacaan nilai komponen', x: 50, y: 30 },
        { id: 'p2', name: 'Terminal Pengujian', function: 'Sambungan komponen', x: 50, y: 70 },
        { id: 'p3', name: 'Pemilih Frekuensi', function: 'Menetapkan frekuensi AC', x: 30, y: 90 },
        { id: 'p4', name: 'Pemilih L/C/R', function: 'Memilih mod', x: 70, y: 90 }
      ],
      usage: 'Nyahkan cas (discharge) kapasitor dahulu, sambung ke meter, pilih L, C, atau R, baca nilai.',
      safety: ['MESTI nya-cas (discharge) kapasitor voltan tinggi sebelum mengukur atau meter akan ROSAK'],
      commonMistakes: ['Lupa menya-cas kapasitor menyebabkan litar dalam meter terbakar'],
      difficulty: 'medium',
      icon: '🔬',
      svgColor: '#ec4899'
    }
  ],
  scenarios: Array.from({length: 32}, (_, i) => {
    // Generate 32 scenarios dynamically covering the topics
    const topics = [
      { t: 'meter-at', d: 'easy' }, { t: 'meter-at', d: 'medium' }, { t: 'meter-at', d: 'medium' }, { t: 'meter-at', d: 'hard' },
      { t: 'multimeter', d: 'easy' }, { t: 'multimeter', d: 'medium' }, { t: 'multimeter', d: 'medium' }, { t: 'multimeter', d: 'hard' },
      { t: 'ralat-pengukuran', d: 'easy' }, { t: 'ralat-pengukuran', d: 'medium' }, { t: 'ralat-pengukuran', d: 'medium' }, { t: 'ralat-pengukuran', d: 'hard' },
      { t: 'osiloskop', d: 'easy' }, { t: 'osiloskop', d: 'medium' }, { t: 'osiloskop', d: 'medium' }, { t: 'osiloskop', d: 'hard' },
      { t: 'penjana-isyarat', d: 'medium' }, { t: 'penjana-isyarat', d: 'medium' }, { t: 'penjana-isyarat', d: 'hard' },
      { t: 'tetimbang-wheatstone', d: 'medium' }, { t: 'tetimbang-wheatstone', d: 'medium' }, { t: 'tetimbang-wheatstone', d: 'hard' },
      { t: 'meter-tenaga', d: 'easy' }, { t: 'meter-tenaga', d: 'medium' }, { t: 'meter-tenaga', d: 'hard' },
      { t: 'meter-tenaga', d: 'easy' }, { t: 'meter-tenaga', d: 'medium' }, { t: 'meter-tenaga', d: 'hard' }, // clamp meter
      { t: 'ralat-pengukuran', d: 'expert' }, { t: 'meter-at', d: 'expert' }, 
      { t: 'osiloskop', d: 'expert' }, { t: 'multimeter', d: 'expert' }
    ];
    return {
      id: `scenario-${i + 1}`,
      situation: `Situasi amali ${i + 1} dalam Makmal Elektrik. Pelajar sedang menjalankan eksperimen berkaitan topik ${topics[i].t}.`,
      question: `Apakah tindakan atau analisis terbaik yang perlu dilakukan dalam situasi ini?`,
      choices: [
        { id: 'a', text: 'Tindakan/Analisis A yang salah kerana tidak selamat atau tidak tepat.', correct: false },
        { id: 'b', text: 'Tindakan yang betul berdasarkan teori atau prosedur operasi standard (SOP).', correct: true },
        { id: 'c', text: 'Tindakan yang keliru dengan fungsi alat lain.', correct: false },
        { id: 'd', text: 'Tindakan yang menyebabkan kemungkinan kerosakan peralatan.', correct: false }
      ],
      explanation: `Jawapan yang tepat adalah berdasarkan prinsip dalam modul ${topics[i].t}. Alat yang betul harus disetkan kepada mod yang sewajarnya.`,
      difficulty: topics[i].d,
      xp: topics[i].d === 'easy' ? 10 : topics[i].d === 'medium' ? 15 : topics[i].d === 'hard' ? 20 : 30,
      clo: 'CLO2',
      topic: topics[i].t
    };
  }),
  quizzes: Array.from({length: 50}, (_, i) => {
    // Generate 50 quizzes
    const modules = ['meter-at', 'multimeter', 'ralat-pengukuran', 'osiloskop', 'penjana-isyarat', 'tetimbang-wheatstone', 'meter-tenaga', 'lcr-meter'];
    const mod = modules[i % modules.length];
    return {
      id: `q-${i + 1}`,
      moduleId: mod,
      type: 'mcq',
      question: `Soalan kuiz asas nombor ${i + 1} berkaitan modul ${mod}?`,
      options: ['Pilihan A', 'Pilihan B (Betul)', 'Pilihan C', 'Pilihan D'],
      correctAnswer: 1,
      explanation: `Penerangan terperinci mengapa B adalah tepat untuk konsep dalam topik ${mod}.`,
      difficulty: i % 3 === 0 ? 'hard' : (i % 2 === 0 ? 'medium' : 'easy'),
      xp: 10,
      clo: 'CLO1',
      topic: mod
    };
  }),
  badges: [
    { id: 'tool-spotter', name: 'Tool Spotter', icon: '🔍', description: 'Kenal 5 alat pengukuran', condition: 'identify5tools', xp: 50 },
    { id: 'multimeter-explorer', name: 'Multimeter Explorer', icon: '⚡', description: 'Selesaikan modul multimeter', condition: 'completeMultimeter', xp: 100 },
    { id: 'waveform-explorer', name: 'Waveform Explorer', icon: '〰️', description: 'Selesaikan modul osiloskop', condition: 'completeOscilloscope', xp: 100 },
    { id: 'simulation-ready', name: 'Simulation Ready', icon: '🧪', description: 'Lulus simulasi pertama', condition: 'passSimulation', xp: 100 },
    { id: 'safety-first', name: 'Safety First', icon: '🛡️', description: 'Lulus safety challenge', condition: 'passSafety', xp: 50 },
    { id: 'measurement-master', name: 'Measurement Master', icon: '🏆', description: 'Lengkap semua modul rasmi', condition: 'completeAll', xp: 200 },
    { id: 'quiz-ace', name: 'Quiz Ace', icon: '🎯', description: 'Skor 100% dalam mana-mana kuiz', condition: 'perfectQuiz', xp: 75 },
    { id: 'streak-champion', name: 'Streak Champion', icon: '🔥', description: '7 hari berturut-turut belajar', condition: 'streak7', xp: 100 }
  ],
  levels: [
    { level: 1, name: 'Measurement Beginner', minXP: 0, icon: '🌱' },
    { level: 2, name: 'Tool Explorer', minXP: 200, icon: '🔧' },
    { level: 3, name: 'Measurement Trainee', minXP: 500, icon: '📐' },
    { level: 4, name: 'Lab Ready', minXP: 1000, icon: '🔬' },
    { level: 5, name: 'Measurement Technician', minXP: 2000, icon: '⚙️' },
    { level: 6, name: 'Measurement Master', minXP: 3500, icon: '🏆' }
  ],
  sopSteps: {
    'multimeter-digital': [
      'Semak keadaan fizikal meter dan prob',
      'Kenal pasti kuantiti yang hendak diukur',
      'Pusingkan selektor fungsi ke fungsi yang betul',
      'Pilih julat (range) yang sesuai',
      'Sambungkan prob pada terminal yang betul (COM dan V/Ω atau COM dan mA/A)',
      'Sambungkan prob meter kepada litar dengan betul (selari untuk voltan, siri untuk arus)',
      'Ambil dan baca bacaan pada paparan LCD',
      'Rekod bacaan dengan unit yang betul',
      'Tanggalkan prob dari litar',
      'Matikan meter dan simpan dengan selamat'
    ],
    'multimeter-analog': [
      'Semak keadaan fizikal meter',
      'Lakukan penentukuran sifar (Zero Adjust) menggunakan pemutar mekanikal',
      'Pusing selektor fungsi ke fungsi yang hendak diukur',
      'Pilih julat tertinggi (jika nilai tidak diketahui)',
      'Jika mengukur rintangan, lakukan Pelarasan Sifar Ohm (Zero Ohm Adjust) dengan menyentuh prob bersama',
      'Sambungkan prob pada terminal yang betul dan ke litar',
      'Ambil bacaan berserenjang dengan cermin skala untuk mengelakkan ralat paralaks',
      'Tanggalkan prob dari litar',
      'Setkan selektor ke fungsi OFF atau voltan AC tertinggi (langkah keselamatan)',
      'Simpan dengan selamat'
    ],
    'osiloskop': [
      'Pasangkan palam pada punca kuasa dan hidupkan (ON)',
      'Laraskan kecerahan (Intensity) dan fokus (Focus)',
      'Setkan semua butang dan tombol ke keadaan normal/auto (atau gunakan AutoSet untuk DMM)',
      'Sambung probe ke terminal CAL untuk penentukuran',
      'Laraskan Volts/Div dan Time/Div supaya isyarat CAL kelihatan jelas',
      'Alihkan probe ke litar yang hendak diukur',
      'Laraskan Trigger untuk menstabilkan bentuk gelombang',
      'Kira nilai Vpp berdasarkan bilangan petak menegak x Volts/Div',
      'Kira Tempoh (T) berdasarkan bilangan petak mendatar x Time/Div',
      'Selesai pengukuran, matikan kuasa dan simpan'
    ],
    'penjana-isyarat': [
      'Hidupkan suis kuasa (Power ON)',
      'Pilih bentuk gelombang (Sinus, Segiempat, Segitiga)',
      'Setkan nilai julat frekuensi (Multiplier) dan laraskan dail frekuensi',
      'Setkan amplitud ke paras minimum (0)',
      'Sambung kabel output BNC ke litar atau osiloskop',
      'Hidupkan Output (jika ada butang berasingan)',
      'Laraskan tombol Amplitud secara perlahan ke paras yang dikehendaki',
      'Ukur dan sahkan isyarat menggunakan osiloskop',
      'Selepas selesai, turunkan amplitud ke sifar',
      'Matikan suis kuasa'
    ],
    'tetimbang-wheatstone': [
      'Sediakan litar Tetimbang Wheatstone',
      'Pastikan galvanometer berada di sifar sebelum bermula',
      'Sambungkan rintangan tidak diketahui di terminal Rx',
      'Pilih nisbah pengganda (Multiplier Ratio) R1/R2',
      'Laraskan lengan boleh laras (R3) sedikit demi sedikit',
      'Tekan suis penekan seketika dan perhati jarum galvanometer',
      'Ulangi pelarasan R3 sehingga galvanometer menunjukkan pesongan sifar (keseimbangan)',
      'Kira Rx dengan menggunakan formula: Rx = (R2/R1) x R3',
      'Rekodkan nilai Rx yang dikira',
      'Matikan bekalan kuasa litar'
    ],
    'wattmeter-analog': [
      'Pastikan bekalan kuasa dimatikan sebelum membuat sambungan',
      'Pilih wattmeter dengan kadaran Voltan dan Arus yang sesuai untuk beban',
      'Sambungkan terminal gegelung arus (secara siri dengan beban)',
      'Sambungkan terminal gegelung voltan (secara selari dengan punca bekalan/beban)',
      'Semak semula sambungan untuk mengelakkan litar pintas atau kerosakan meter',
      'Hidupkan bekalan kuasa litar',
      'Ambil bacaan kuasa dari skala dengan mengambil kira ralat paralaks',
      'Rekod bacaan berserta unit (Watt)',
      'Matikan bekalan kuasa',
      'Tanggalkan semua sambungan litar dan simpan'
    ],
    'clamp-meter': [
      'Semak keadaan clamp meter',
      'Pilih fungsi ukuran Arus AC (ACA) pada pemilih fungsi',
      'Pilih julat yang lebih tinggi daripada jangkaan arus beban',
      'Tekan pemicu (trigger) untuk membuka rahang pengapit',
      'Masukkan HANYA SATU kabel wayar hidup (Live/Fasa) ke dalam rahang',
      'Lepaskan pemicu supaya rahang tertutup rapat mengelilingi wayar',
      'Baca nilai arus pada skrin LCD',
      'Keluarkan clamp meter dari wayar',
      'Matikan fungsi (OFF)',
      'Simpan clamp meter dalam bekas penyimpan'
    ],
    'lcr-meter': [
      'Hidupkan LCR meter (Power ON)',
      'Pilih kuantiti yang hendak diukur: Induktans (L), Kapasitans (C), atau Rintangan (R)',
      'Pilih julat pengukuran atau biarkan pada Auto',
      'Pilih frekuensi ujian (Test Frequency) yang bersesuaian dengan komponen',
      'PENTING: Pastikan kapasitor (jika diuji) dinyah-cas (discharge) sepenuhnya',
      'Sambungkan komponen ke terminal pengujian meter',
      'Tunggu bacaan menjadi stabil',
      'Ambil bacaan pada paparan dan rekodkan bersama unit yang betul',
      'Tanggalkan komponen dari terminal',
      'Matikan LCR meter'
    ]
  },
  safetyModule: {
    title: 'Safety First — Keselamatan Pengukuran',
    topics: [
      { title: 'Semak Keadaan Alat', content: 'Sentiasa periksa integriti fizikal meter. Wayar prob terdedah boleh menyebabkan renjatan elektrik.' },
      { title: 'Pilih Fungsi yang Betul', content: 'Pastikan multimeter diletakkan di mod yang sesuai. Mengukur voltan pada mod ohm akan merosakkan meter.' },
      { title: 'Pilih Julat yang Sesuai', content: 'Sentiasa mula dengan julat (range) tertinggi dan turunkan berperingkat sehingga bacaan mudah dibaca.' },
      { title: 'Sambungan Terminal yang Betul', content: 'Voltmeter selari (parallel), Ammeter bersiri (series). Jangan terbalikkan.' },
      { title: 'Elakkan Sambungan yang Salah', content: 'Sambungan ammeter secara selari akan menyebabkan rintangan terlalu rendah (litar pintas) dan fius akan terbakar.' },
      { title: 'Ikut Manual / SOP', content: 'Setiap alat mempunyai spesifikasi operasi maksimum (CAT Rating), sentiasa patuhi garis panduan tersebut.' }
    ],
    scenarios: [
      { situation: 'Pelajar ingin mengukur arus, dia menyambung multimeter secara selari dengan mentol.', question: 'Apakah kesilapan pelajar?', answer: 'Menyambung meter arus secara selari.', explanation: 'Meter arus harus disambungkan secara siri. Sambungan selari akan merosakkan fius dalam meter kerana rintangan meter arus sangat rendah.' }
    ]
  },
  finalChallenge: {
    title: 'MEASUREMENT MASTER CHALLENGE',
    description: 'Uji kemahiran pengukuran anda dengan 10 cabaran praktikal yang menggabungkan kesemua modul.',
    questions: Array.from({length: 10}, (_, i) => ({
      id: `fc-${i + 1}`,
      scenario: `Cabaran Pengukuran Makmal ${i + 1}. Anda dikehendaki menyediakan litar untuk mengukur parameter tertentu bagi peralatan ujian.`,
      steps: [
        { question: 'Pilih alat yang sesuai', options: ['Multimeter', 'Osiloskop', 'Wattmeter', 'Clamp Meter'], correct: i % 4 },
        { question: 'Pilih mod/fungsi yang betul', options: ['V-AC', 'A-DC', 'Rintangan', 'Frekuensi'], correct: i % 3 }
      ],
      xp: 50
    })),
    scoring: {
      master: { min: 90, label: 'Measurement Master', icon: '🏆' },
      labReady: { min: 80, label: 'Lab Ready', icon: '🔬' },
      trainee: { min: 70, label: 'Measurement Trainee', icon: '📐' },
      needPractice: { min: 0, label: 'Perlu Lebih Latihan', icon: '📚' }
    }
  },
  sampleStudents: [
    { id: 's1', name: 'Ali bin Ahmad', progress: 85, xp: 1240, avgScore: 88, modulesCompleted: 6, totalModules: 7, weakTopic: 'Osiloskop', lastActivity: 'Hari ini' },
    { id: 's2', name: 'Siti Nurhaliza', progress: 92, xp: 1580, avgScore: 94, modulesCompleted: 7, totalModules: 7, weakTopic: '-', lastActivity: 'Hari ini' },
    { id: 's3', name: 'Abu Bakar', progress: 72, xp: 980, avgScore: 76, modulesCompleted: 5, totalModules: 7, weakTopic: 'Multimeter', lastActivity: 'Semalam' },
    { id: 's4', name: 'Nurul Izzah', progress: 65, xp: 820, avgScore: 71, modulesCompleted: 4, totalModules: 7, weakTopic: 'Tetimbang Wheatstone', lastActivity: '2 hari lalu' },
    { id: 's5', name: 'Muhammad Hafiz', progress: 45, xp: 540, avgScore: 62, modulesCompleted: 3, totalModules: 7, weakTopic: 'Osiloskop', lastActivity: '3 hari lalu' },
    { id: 's6', name: 'Aina Sofea', progress: 88, xp: 1340, avgScore: 90, modulesCompleted: 6, totalModules: 7, weakTopic: 'Penjana Isyarat', lastActivity: 'Hari ini' },
    { id: 's7', name: 'Ahmad Danial', progress: 58, xp: 700, avgScore: 68, modulesCompleted: 4, totalModules: 7, weakTopic: 'Meter Tenaga', lastActivity: 'Semalam' },
    { id: 's8', name: 'Fatimah Zahra', progress: 78, xp: 1050, avgScore: 82, modulesCompleted: 5, totalModules: 7, weakTopic: 'Ralat Pengukuran', lastActivity: 'Hari ini' }
  ]
};
