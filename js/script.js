(() => {
  const IMG_DIMS = {
  "logo.svg": [260, 220],
  "/uploads/occasion-anniversary.webp": [960, 640],
  "/uploads/occasion-baby-shower.webp": [960, 640],
  "/uploads/teacher-books.jpg": [520, 520],
  "/uploads/occasion-birthday.webp": [960, 640],
  "/uploads/occasion-gifts.webp": [960, 640],
  "/uploads/occasion-corporate.webp": [960, 640],
  "/uploads/img_2026_08_04_00_11_0445861a.jpg": [800, 765],
  "/uploads/occasion-housewarming.webp": [960, 540],
  "/uploads/occasion-wedding.webp": [960, 640],
  "/uploads/img_2026_08_07_05_51_19a7e00f.jpg": [558, 548],
  "/uploads/img_2026_08_04_00_29_04359c64.jpg": [800, 666],
  "/uploads/img_2026_08_04_00_25_12ae37b0.jpg": [800, 765],
  "/uploads/img_2026_08_07_06_37_25125bd6.jpg": [508, 510],
  "/uploads/img_2026_08_14_17_39_25caca01.png": [269, 462],
  "/uploads/img_2026_08_08_17_30_584dfcce.png": [548, 542],
  "/uploads/img_2026_08_11_16_47_000cbcde.png": [477, 493],
  "/uploads/img_2026_08_09_16_31_19d2e7d5.png": [551, 537],
  "/uploads/img_2026_08_15_17_46_59560804.png": [559, 544],
  "/uploads/img_2026_08_15_18_22_43865f04.png": [537, 534],
  "/uploads/img_2026_08_14_17_26_02dcb2cf.png": [543, 543],
  "/uploads/img_2026_08_13_10_40_170453b8.png": [466, 471],
  "/uploads/img_2026_08_12_17_25_47f1d0a9.png": [543, 544],
  "/uploads/img_2026_08_13_17_30_57c591aa.png": [535, 533],
  "/uploads/img_2026_08_12_16_54_46ca1e9c.png": [541, 517],
  "/uploads/img_2026_08_11_17_16_45060453.png": [507, 485],
  "/uploads/img_2026_08_08_17_14_241d404b.png": [427, 420],
  "/uploads/img_2026_08_12_17_30_117a0af2.png": [616, 431],
  "/uploads/img_2026_08_12_16_33_599a0463.png": [550, 572],
  "/uploads/img_2026_08_12_16_28_15c28fae.png": [555, 576],
  "/uploads/img_2026_08_10_15_16_419f0857.png": [487, 480],
  "/uploads/img_2026_08_14_18_26_22ed508d.png": [533, 539],
  "/uploads/img_2026_08_08_14_51_07ac68fc.png": [529, 534],
  "/uploads/img_2026_08_13_17_25_589ca6d7.png": [548, 542],
  "/uploads/img_2026_08_12_17_17_21b4c829.png": [552, 549],
  "/uploads/img_2026_08_09_16_22_58cd4937.png": [533, 486],
  "/uploads/img_2026_08_14_18_44_343dbc4f.png": [537, 535],
  "/uploads/img_2026_08_10_15_29_4391b7ca.png": [387, 387],
  "/uploads/img_2026_08_10_00_32_2108293e.png": [551, 569],
  "/uploads/img_2026_08_14_17_33_0942418d.png": [447, 391],
  "/uploads/img_2026_08_12_16_41_276e77ce.png": [436, 408],
  "/uploads/img_2026_08_11_17_42_0435a694.png": [360, 386],
  "/uploads/img_2026_08_14_17_43_36396c7f.png": [533, 529],
  "/uploads/img_2026_08_12_16_50_12b1b524.png": [464, 338],
  "/uploads/img_2026_08_09_16_42_3003baa4.png": [540, 526],
  "/uploads/img_2026_08_13_10_45_1756d77d.png": [385, 382],
  "/uploads/img_2026_08_12_16_46_396bb5f2.png": [422, 427],
  "/uploads/img_2026_08_13_10_31_177f1ead.png": [333, 448],
  "/uploads/img_2026_08_12_17_22_42bc69ca.png": [424, 553],
  "/uploads/img_2026_08_11_17_22_44548167.png": [379, 376],
  "/uploads/img_2026_08_11_16_41_1305bce3.png": [401, 439],
  "/uploads/img_2026_08_12_17_12_4065e5cd.png": [544, 537],
  "/uploads/img_2026_08_10_15_23_12836cbb.png": [380, 488],
  "/uploads/img_2026_08_10_15_35_23979448.png": [394, 383],
  "/uploads/img_2026_08_13_17_12_321eca38.png": [523, 540],
  "/uploads/img_2026_08_09_16_48_233b3fec.png": [521, 531],
  "/uploads/img_2026_08_08_17_23_11b2a38d.png": [554, 465],
  "/uploads/img_2026_08_11_16_58_238977b3.png": [425, 578],
  "/uploads/img_2026_08_14_18_28_25f06eeb.png": [531, 540],
  "/uploads/img_2026_08_09_16_17_22492255.png": [550, 535],
  "/uploads/img_2026_08_13_17_36_16a112da.png": [522, 524],
  "/uploads/img_2026_08_13_01_44_58ba6539.png": [543, 535],
  "/uploads/img_2026_08_14_18_34_37c5b7ed.png": [904, 489],
  "/uploads/img_2026_08_11_16_52_3168804a.png": [477, 489],
  "/uploads/img_2026_08_10_14_58_19c57507.png": [393, 400],
  "/uploads/img_2026_08_09_16_38_06371d98.png": [545, 504],
  "/uploads/img_2026_08_08_16_47_21a3345d.png": [540, 527],
  "/uploads/img_2026_08_08_16_40_3072e7a3.png": [549, 533],
  "/uploads/img_2026_08_10_15_11_55754426.png": [339, 462],
  "/uploads/img_2026_08_10_14_54_1240eb76.png": [615, 628],
  "/uploads/img_2026_08_14_18_39_56ab0860.png": [628, 490],
  "/uploads/img_2026_08_10_00_25_57755cf4.png": [550, 556],
  "/uploads/img_2026_08_12_16_59_256a865b.png": [529, 523],
  "/uploads/img_2026_08_09_16_00_04dd4cd0.png": [511, 530],
  "/uploads/img_2026_08_11_17_46_3450cb93.png": [285, 384],
  "/uploads/img_2026_08_11_17_38_003a16d3.png": [385, 380],
  "/uploads/img_2026_08_11_17_32_586e2e07.png": [516, 484],
  "/uploads/img_2026_08_11_17_27_191d7719.png": [462, 489],
  "/uploads/img_2026_08_11_17_12_01466496.png": [484, 492],
  "/uploads/img_2026_08_09_16_09_18608842.png": [486, 543],
  "/uploads/img_2026_08_13_17_16_36da512b.png": [537, 530],
  "/uploads/img_2026_08_18_16_21_465424e3.png": [406, 401],
  "/uploads/img_2026_08_18_16_27_23dba2b7.png": [495, 458],
  "/uploads/img_2026_08_18_16_34_47da2ef8.png": [544, 537],
  "/uploads/img_2026_08_20_16_06_52b97696.png": [550, 547],
  "/uploads/img_2026_08_20_16_14_5239a1fa.png": [540, 544],
  "/uploads/img_2026_08_20_16_30_49b9ed57.png": [513, 498],
  "/uploads/img_2026_08_20_16_57_18af714e.png": [539, 550],
  "/uploads/img_2026_08_20_17_01_33ae0ed5.png": [538, 532],
  "/uploads/img_2026_08_20_17_05_23b8109f.png": [540, 546],
  "/uploads/img_2026_08_20_17_11_107e3ba5.png": [532, 531],
  "/uploads/img_2026_08_21_17_42_47240cc7.png": [529, 478],
  "/uploads/img_2026_08_21_17_52_34e02718.png": [554, 474],
  "/uploads/img_2026_08_21_17_57_595301f7.png": [570, 476],
  "/uploads/img_2026_08_21_18_06_18d26646.png": [525, 523],
  "/uploads/img_2026_08_21_18_10_4832cd88.png": [538, 524],
  "/uploads/img_2026_08_21_18_15_1188f168.png": [531, 472],
  "/uploads/img_2026_08_21_18_17_37a0257b.png": [463, 508],
  "/uploads/img_2026_08_23_15_52_13a90b34.png": [537, 493],
  "/uploads/img_2026_08_23_16_12_48c81f2a.png": [559, 479],
  "/uploads/img_2026_08_23_16_18_269a8ef8.png": [522, 415],
  "/uploads/img_2026_08_23_16_24_05f56d5e.png": [546, 546],
  "/uploads/img_2026_08_23_16_28_45a971f0.png": [521, 513],
  "/uploads/img_2026_08_23_16_35_50200693.png": [549, 481],
  "/uploads/img_2026_08_25_15_59_573b79bd.png": [471, 544],
  "/uploads/img_2026_08_25_16_06_26713517.png": [517, 540],
  "/uploads/img_2026_08_25_16_09_420f80bd.png": [543, 537],
  "/uploads/img_2026_08_25_16_12_4548cff6.png": [530, 513],
  "/uploads/img_2026_08_25_16_18_42c07567.png": [525, 536],
  "/uploads/img_2026_08_25_16_22_416ce25f.png": [542, 539],
  "/uploads/img_2026_08_25_16_27_36728a8d.png": [521, 516],
  "/uploads/img_2026_08_25_16_30_34110eb0.png": [533, 523],
  "/uploads/img_2026_08_25_16_35_1948057a.png": [528, 505],
  "/uploads/img_2026_08_25_16_39_10b43ece.png": [546, 470],
  "/uploads/img_2026_08_25_16_43_025157c5.png": [551, 540],
  "/uploads/img_2026_08_25_16_47_0326fff1.png": [483, 481],
  "/uploads/img_2026_08_25_16_54_33a8753c.png": [470, 446],
  "/uploads/img_2026_08_25_16_58_30672031.png": [462, 460],
  "/uploads/img_2026_08_25_17_02_1920aa0d.png": [553, 552],
  "/uploads/img_2026_08_25_17_07_28c16edc.png": [498, 489],
  "/uploads/img_2026_09_02_15_43_29f3c1ca.png": [395, 340],
  "/uploads/img_2026_09_02_15_48_32ba89e5.png": [343, 398],
  "/uploads/img_2026_09_02_15_54_31da5409.png": [352, 385],
  "/uploads/img_2026_09_02_16_01_149442ec.png": [517, 536],
  "/uploads/img_2026_09_02_16_05_4629aab8.png": [519, 531],
  "/uploads/img_2026_09_02_16_09_33156e89.png": [530, 544],
  "/uploads/img_2026_09_02_16_14_19a26271.png": [527, 470],
  "/uploads/img_2026_09_02_16_17_27fa6e9a.png": [550, 546],
  "/uploads/img_2026_09_02_16_20_469b31e1.png": [561, 505],
  "/uploads/img_2026_09_12_17_45_53368132.png": [385, 388],
  "/uploads/img_2026_09_10_17_54_4277e4c8.png": [526, 523],
  "/uploads/img_2026_09_10_17_27_340b68d1.png": [518, 536],
  "/uploads/img_2026_09_12_18_25_5999514f.png": [416, 369],
  "/uploads/img_2026_09_12_18_16_056cfdca.png": [285, 373],
  "/uploads/img_2026_09_12_18_12_46794f20.png": [350, 405],
  "/uploads/img_2026_09_10_18_10_50b3e911.png": [303, 378],
  "/uploads/img_2026_09_12_17_55_12201c4a.png": [388, 397],
  "/uploads/img_2026_09_10_18_16_3013f29f.png": [391, 382],
  "/uploads/img_2026_09_10_18_05_52eb34a5.png": [586, 534],
  "/uploads/img_2026_09_10_18_01_08152e94.png": [542, 535],
  "/uploads/img_2026_09_12_18_06_07e34ed8.png": [395, 381],
  "/uploads/img_2026_09_12_18_02_34215454.png": [396, 382],
  "/uploads/img_2026_09_12_17_58_55e41d44.png": [394, 393],
  "/uploads/img_2026_09_12_17_49_32f1fd22.png": [386, 396],
  "/uploads/img_2026_09_10_17_57_2842c5d2.png": [552, 538],
  "/uploads/img_2026_09_10_17_50_37124630.png": [542, 480],
  "/uploads/img_2026_09_10_17_45_56398755.png": [355, 350],
  "/uploads/img_2026_09_10_17_38_232231a4.png": [354, 342],
  "/uploads/img_2026_09_10_17_31_59448192.png": [548, 536],
  "/uploads/img_2026_08_10_14_58_19c57507.webp": [393, 400],
  "/uploads/img_2026_08_10_14_54_1240eb76.webp": [615, 628],
  "/uploads/img_2026_08_09_16_38_06371d98.webp": [545, 504],
  "/uploads/img_2026_08_08_17_30_584dfcce.webp": [548, 542],
  "/uploads/img_2026_08_11_17_42_0435a694.webp": [360, 386],
  "/uploads/img_2026_08_11_17_38_003a16d3.webp": [385, 380],
  "/uploads/img_2026_08_12_17_30_117a0af2.webp": [616, 431],
  "/uploads/img_2026_08_18_16_27_23dba2b7.webp": [495, 458],
  "/uploads/img_2026_08_18_16_21_465424e3.webp": [406, 401],
  "/uploads/img_2026_08_14_18_39_56ab0860.webp": [628, 490],
  "/uploads/img_2026_08_14_17_33_0942418d.webp": [447, 391],
  "/uploads/img_2026_08_13_10_45_1756d77d.webp": [385, 382],
  "/uploads/img_2026_08_13_10_40_170453b8.webp": [466, 471],
  "/uploads/img_2026_08_13_10_31_177f1ead.webp": [333, 448],
  "/uploads/img_2026_08_12_16_50_12b1b524.webp": [464, 338],
  "/uploads/img_2026_08_12_16_46_396bb5f2.webp": [422, 427],
  "/uploads/img_2026_08_12_16_41_276e77ce.webp": [436, 408],
  "/uploads/img_2026_08_23_16_18_269a8ef8.webp": [522, 415],
  "/uploads/img_2026_08_23_16_12_48c81f2a.webp": [559, 479],
  "/uploads/img_2026_08_23_15_52_13a90b34.webp": [537, 493],
  "/uploads/img_2026_08_11_17_22_44548167.webp": [379, 376],
  "/uploads/img_2026_08_11_16_41_1305bce3.webp": [401, 439],
  "/uploads/img_2026_08_10_15_35_23979448.webp": [394, 383],
  "/uploads/img_2026_08_10_15_29_4391b7ca.webp": [387, 387],
  "/uploads/img_2026_08_10_00_25_57755cf4.webp": [550, 556],
  "/uploads/img_2026_09_20_17_29_39c1aa4c.png": [443, 404],
  "/uploads/img_2026_09_20_17_20_471214b6.png": [291, 271],
  "/uploads/img_2026_09_20_17_15_465c9a01.png": [488, 354],
  "/uploads/img_2026_09_20_17_09_469d0e09.png": [382, 377],
  "/uploads/img_2026_09_12_18_25_5999514f.webp": [416, 369],
  "/uploads/img_2026_09_12_18_16_056cfdca.webp": [285, 373],
  "/uploads/img_2026_09_12_18_12_46794f20.webp": [350, 405],
  "/uploads/img_2026_09_10_18_10_50b3e911.webp": [303, 378],
  "/uploads/img_2026_08_11_16_58_238977b3.webp": [425, 578],
  "/uploads/img_2026_08_10_15_11_55754426.webp": [339, 462],
  "/uploads/img_2026_09_28_16_46_035c14c0.png": [428, 471],
  "/uploads/img_2026_09_28_16_41_21cdf1c7.png": [589, 476],
  "/uploads/img_2026_09_25_19_28_56901942.png": [701, 477],
  "/uploads/img_2026_10_08_22_52_17_____49febce.png": [452, 611],
  "/uploads/img_2026_10_07_22_11_26_____153225c.png": [299, 602],
  "/uploads/img_2026_10_04_18_29_5586bce6.png": [444, 619],
  "/uploads/img_2026_10_04_18_23_4738f59d.png": [443, 629],
  "/uploads/img_2026_10_01_18_28_15400743.png": [532, 502],
  "/uploads/img_2026_08_14_17_39_25caca01.webp": [269, 462],
  "/uploads/img_2026_08_11_17_46_3450cb93.webp": [285, 384],
  "/uploads/img_2026_08_14_18_34_37c5b7ed.webp": [904, 489],
  "/uploads/img_2026_10_09_23_34_24_5__413226f0.png": [412, 606],
  "/uploads/img_2026_10_08_00_22_00_____19cc0d0.png": [470, 594],
  "/uploads/img_2026_10_06_16_38_432d41d1.png": [379, 511],
  "/uploads/img_2026_10_06_16_36_1260d980.png": [410, 592],
  "/uploads/img_2026_10_04_19_01_14f11533.png": [379, 520],
  "/uploads/img_2026_10_04_18_57_4213101a.png": [417, 559],
  "/uploads/img_2026_10_04_18_49_144b5e3f.png": [389, 574],
  "/uploads/img_2026_10_03_03_09_1741d2d6.png": [411, 305],
  "/uploads/img_2026_10_02_17_35_10a02ebf.png": [424, 386],
  "/uploads/img_2026_10_01_18_11_492a97b9.png": [550, 545],
  "/uploads/img_2026_10_01_18_08_0089b702.png": [533, 544],
  "/uploads/img_2026_09_20_17_04_14e0b54a.png": [552, 549],
  "/uploads/img_2026_09_12_17_45_53368132.webp": [385, 388],
  "/uploads/img_2026_09_10_17_54_4277e4c8.webp": [526, 523],
  "/uploads/img_2026_09_10_17_27_340b68d1.webp": [518, 536],
  "/uploads/img_2026_09_02_16_09_33156e89.webp": [530, 544],
  "/uploads/img_2026_09_02_16_05_4629aab8.webp": [519, 531],
  "/uploads/img_2026_09_02_16_01_149442ec.webp": [517, 536],
  "/uploads/img_2026_09_02_15_54_31da5409.webp": [352, 385],
  "/uploads/img_2026_08_25_16_27_36728a8d.webp": [521, 516],
  "/uploads/img_2026_08_25_16_22_416ce25f.webp": [542, 539],
  "/uploads/img_2026_08_25_16_18_42c07567.webp": [525, 536],
  "/uploads/img_2026_08_25_16_12_4548cff6.webp": [530, 513],
  "/uploads/img_2026_08_25_16_09_420f80bd.webp": [543, 537],
  "/uploads/img_2026_08_25_16_06_26713517.webp": [517, 540],
  "/uploads/img_2026_08_25_15_59_573b79bd.webp": [471, 544],
  "/uploads/img_2026_08_23_16_28_45a971f0.webp": [521, 513],
  "/uploads/img_2026_08_23_16_24_05f56d5e.webp": [546, 546],
  "/uploads/img_2026_08_21_18_15_1188f168.webp": [531, 472],
  "/uploads/img_2026_08_21_18_06_18d26646.webp": [525, 523],
  "/uploads/img_2026_08_20_16_57_18af714e.webp": [539, 550],
  "/uploads/img_2026_08_20_17_01_33ae0ed5.webp": [538, 532],
  "/uploads/img_2026_08_20_16_30_49b9ed57.webp": [513, 498],
  "/uploads/img_2026_08_14_18_44_343dbc4f.webp": [537, 535],
  "/uploads/img_2026_08_14_18_28_25f06eeb.webp": [531, 540],
  "/uploads/img_2026_08_14_18_26_22ed508d.webp": [533, 539],
  "/uploads/img_2026_08_14_17_43_36396c7f.webp": [533, 529],
  "/uploads/img_2026_08_14_17_26_02dcb2cf.webp": [543, 543],
  "/uploads/img_2026_08_13_17_36_16a112da.webp": [522, 524],
  "/uploads/img_2026_08_13_17_16_36da512b.webp": [537, 530],
  "/uploads/img_2026_08_13_17_12_321eca38.webp": [523, 540],
  "/uploads/img_2026_08_13_01_44_58ba6539.webp": [543, 535],
  "/uploads/img_2026_08_12_17_25_47f1d0a9.webp": [543, 544],
  "/uploads/img_2026_08_12_17_22_42bc69ca.webp": [424, 553],
  "/uploads/img_2026_08_12_16_28_15c28fae.webp": [555, 576],
  "/uploads/img_2026_08_09_16_42_3003baa4.webp": [540, 526],
  "/uploads/img_2026_08_09_16_09_18608842.webp": [486, 543],
  "/uploads/img_2026_08_08_17_23_11b2a38d.webp": [554, 465],
  "/uploads/img_2026_08_08_17_14_241d404b.webp": [427, 420],
  "/uploads/img_2026_08_08_16_40_3072e7a3.webp": [549, 533],
  "/uploads/img_2026_08_21_18_17_37a0257b.webp": [463, 508],
  "/uploads/img_2026_10_14_22_02_31____5142b12f.png": [659, 605],
  "/uploads/img_2026_10_10_13_14_09_____33a5895.png": [524, 614],
  "/uploads/img_2026_10_10_08_38_15___0_28b00b1.png": [451, 518],
  "/uploads/img_2026_10_03_17_37_21131a83.png": [525, 431],
  "/uploads/img_2026_10_03_17_18_3361d8c0.png": [520, 516],
  "/uploads/img_2026_09_23_17_19_18583c4f.png": [656, 565],
  "/uploads/img_2026_09_12_18_06_07e34ed8.webp": [395, 381],
  "/uploads/img_2026_09_12_18_02_34215454.webp": [396, 382],
  "/uploads/img_2026_09_12_17_58_55e41d44.webp": [394, 393],
  "/uploads/img_2026_09_12_17_49_32f1fd22.webp": [386, 396],
  "/uploads/img_2026_09_10_17_57_2842c5d2.webp": [552, 538],
  "/uploads/img_2026_09_10_17_50_37124630.webp": [542, 480],
  "/uploads/img_2026_09_10_17_45_56398755.webp": [355, 350],
  "/uploads/img_2026_09_10_17_38_232231a4.webp": [354, 342],
  "/uploads/img_2026_09_10_17_31_59448192.webp": [548, 536],
  "/uploads/img_2026_09_02_16_20_469b31e1.webp": [561, 505],
  "/uploads/img_2026_09_02_16_17_27fa6e9a.webp": [550, 546],
  "/uploads/img_2026_09_02_16_14_19a26271.webp": [527, 470],
  "/uploads/img_2026_09_02_15_48_32ba89e5.webp": [343, 398],
  "/uploads/img_2026_08_25_17_07_28c16edc.webp": [498, 489],
  "/uploads/img_2026_08_25_16_35_1948057a.webp": [528, 505],
  "/uploads/img_2026_08_25_16_30_34110eb0.webp": [533, 523],
  "/uploads/img_2026_08_25_17_02_1920aa0d.webp": [553, 552],
  "/uploads/img_2026_08_20_16_14_5239a1fa.webp": [540, 544],
  "/uploads/img_2026_08_20_16_06_52b97696.webp": [550, 547],
  "/uploads/img_2026_08_18_16_34_47da2ef8.webp": [544, 537],
  "/uploads/img_2026_08_13_17_30_57c591aa.webp": [535, 533],
  "/uploads/img_2026_08_13_17_25_589ca6d7.webp": [548, 542],
  "/uploads/img_2026_08_12_16_33_599a0463.webp": [550, 572],
  "/uploads/img_2026_08_11_17_32_586e2e07.webp": [516, 484],
  "/uploads/img_2026_08_11_17_27_191d7719.webp": [462, 489],
  "/uploads/img_2026_08_11_17_16_45060453.webp": [507, 485],
  "/uploads/img_2026_08_11_17_12_01466496.webp": [484, 492],
  "/uploads/img_2026_08_11_16_52_3168804a.webp": [477, 489],
  "/uploads/img_2026_08_11_16_47_000cbcde.webp": [477, 493],
  "/uploads/img_2026_08_10_15_23_12836cbb.webp": [380, 488],
  "/uploads/img_2026_08_10_15_16_419f0857.webp": [487, 480],
  "/uploads/img_2026_08_10_00_32_2108293e.webp": [551, 569],
  "/uploads/img_2026_08_09_16_48_233b3fec.webp": [521, 531],
  "/uploads/img_2026_08_09_16_00_04dd4cd0.webp": [511, 530],
  "/uploads/img_2026_08_08_16_47_21a3345d.webp": [540, 527],
  "/uploads/img_2026_08_08_14_51_07ac68fc.webp": [529, 534],
  "/uploads/img_2026_08_04_00_29_04359c64.webp": [800, 666],
  "/uploads/img_2026_08_04_00_25_12ae37b0.webp": [800, 765],
  "/uploads/img_2026_10_16_22_41_36_69_91ff77c7.png": [575, 613],
  "/uploads/img_2026_10_14_22_08_05_78__21dcea3.png": [462, 589],
  "/uploads/img_2026_10_08_23_09_22_____6fb4243.png": [502, 466],
  "/uploads/img_2026_10_08_23_01_09_8__450287cf.png": [613, 576],
  "/uploads/img_2026_10_08_22_48_44__9__30a0223.png": [550, 462],
  "/uploads/img_2026_10_08_22_44_42___5822eb85f.png": [478, 443],
  "/uploads/img_2026_10_07_22_26_01___212c7b6e8.png": [463, 629],
  "/uploads/img_2026_10_03_17_31_30d9394c.png": [554, 520],
  "/uploads/img_2026_10_03_17_23_2404db72.png": [500, 473],
  "/uploads/img_2026_10_01_19_24_52dcc7fa.png": [410, 493],
  "/uploads/img_2026_10_01_18_34_34dd50fd.png": [548, 541],
  "/uploads/img_2026_09_23_17_29_389e820a.png": [534, 513],
  "/uploads/img_2026_09_20_16_58_4894b1ed.png": [535, 539],
  "/uploads/img_2026_09_12_17_55_12201c4a.webp": [388, 397],
  "/uploads/img_2026_09_10_18_16_3013f29f.webp": [391, 382],
  "/uploads/img_2026_09_10_18_05_52eb34a5.webp": [586, 534],
  "/uploads/img_2026_09_10_18_01_08152e94.webp": [542, 535],
  "/uploads/img_2026_09_02_15_43_29f3c1ca.webp": [395, 340],
  "/uploads/img_2026_08_25_16_58_30672031.webp": [462, 460],
  "/uploads/img_2026_08_25_16_54_33a8753c.webp": [470, 446],
  "/uploads/img_2026_08_25_16_47_0326fff1.webp": [483, 481],
  "/uploads/img_2026_08_25_16_43_025157c5.webp": [551, 540],
  "/uploads/img_2026_08_25_16_39_10b43ece.webp": [546, 470],
  "/uploads/img_2026_08_23_16_35_50200693.webp": [549, 481],
  "/uploads/img_2026_08_21_18_10_4832cd88.webp": [538, 524],
  "/uploads/img_2026_08_21_17_57_595301f7.webp": [570, 476],
  "/uploads/img_2026_08_21_17_52_34e02718.webp": [554, 474],
  "/uploads/img_2026_08_20_17_11_107e3ba5.webp": [532, 531],
  "/uploads/img_2026_08_20_17_05_23b8109f.webp": [540, 546],
  "/uploads/img_2026_08_15_18_22_43865f04.webp": [537, 534],
  "/uploads/img_2026_08_15_17_46_59560804.webp": [559, 544],
  "/uploads/img_2026_08_12_17_17_21b4c829.webp": [552, 549],
  "/uploads/img_2026_08_12_17_12_4065e5cd.webp": [544, 537],
  "/uploads/img_2026_08_12_16_59_256a865b.webp": [529, 523],
  "/uploads/img_2026_08_12_16_54_46ca1e9c.webp": [541, 517],
  "/uploads/img_2026_08_09_16_31_19d2e7d5.webp": [551, 537],
  "/uploads/img_2026_08_09_16_22_58cd4937.webp": [533, 486],
  "/uploads/img_2026_08_09_16_17_22492255.webp": [550, 535],
  "/uploads/img_2026_08_21_17_42_47240cc7.webp": [529, 478],
  "/uploads/img_2026_10_16_23_46_18_6_4_12771d5.png": [381, 359]
  };

  function dimAttr(src) {
    const d = src ? IMG_DIMS[src] : null;
    return d ? ' width="' + d[0] + '" height="' + d[1] + '"' : "";
  }
  window.dimAttr = dimAttr;

  let PRODUCTS = (window.GIFT_PRODUCTS || []).slice();
  const PRODUCTS_KEY = "giftora_cart";
  const CURRENCY = "₹";
  const MIDNIGHT_FEE = 300;

  function fp32(str) {
    let h = 0x811c9dc5;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = (h * 0x01000193) >>> 0;
    }
    return h >>> 0;
  }

  let liveFingerprint = fp32(JSON.stringify(window.GIFT_PRODUCTS || []));

  async function refreshProducts() {
    try {
      const res = await fetch("/api/products", { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      if (data && Array.isArray(data.products) && data.products.length > 0) {
        const fp = fp32(JSON.stringify(data.products));
        if (liveFingerprint === fp) return;
        liveFingerprint = fp;
        PRODUCTS = data.products;
        renderProducts();
      }
    } catch {}
  }

  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => document.querySelectorAll(sel);
  const cartBtn = $("#cartBtn");
  const cartBadge = $("#cartBadge");
  const cartDrawer = $("#cartDrawer");
  const cartOverlay = $("#cartOverlay");
  const cartClose = $("#cartClose");
  const cartItemsEl = $("#cartItems");
  const cartTotalEl = $("#cartTotal");
  const checkoutBtn = $("#checkoutBtn");
  const productsGrid = $("#productsGrid");
  /* Additional grids that opt in with data-products-grid, each narrowed by an
     optional data-gender value (e.g. <div class="products-grid"
     data-products-grid data-gender="men">). Lets one page show a "for him" and
     a "for her" section off the same catalogue without duplicating card code. */
  const splitGrids = Array.from($$("[data-products-grid]")).filter((el) => el !== productsGrid);
  const allGrids = [productsGrid, ...splitGrids].filter(Boolean);
  const emptyState = $("#emptyState");
  const searchInput = $("#searchInput");
  const filterBtns = $("#filterBtns");
  const toastEl = $("#toast");
  const navbar = $("#navbar");
  const menuToggle = $("#menuToggle");
  const navLinks = $("#navLinks");
  const contactForm = $("#contactForm");
  const vendorForm = $("#vendorForm");
  const checkoutModal = $("#checkoutModal");
  const checkoutOverlay = $("#checkoutOverlay");
  const checkoutClose = $("#checkoutClose");
  const checkoutForm = $("#checkoutForm");
  const orderSummary = $("#orderSummary");
  const checkoutTotal = $("#checkoutTotal");
  const placeOrderBtn = $("#placeOrderBtn");
  const checkoutSuccess = $("#checkoutSuccess");
  const successOrderId = $("#successOrderId");
  const successDone = $("#successDone");
  const upiOverlay = $("#upiOverlay");
  const upiModal = $("#upiModal");
  const upiClose = $("#upiClose");
  const upiQr = $("#upiQr");
  const upiAmount = $("#upiAmount");
  const upiIdText = $("#upiIdText");
  const upiPaidBtn = $("#upiPaidBtn");
  const couponInput = $("#couponInput");
  const couponApplyBtn = $("#couponApplyBtn");
  const couponMsg = $("#couponMsg");

  const PAGE_CATEGORY = window.PAGE_CATEGORY || null;
  const PAGE_FESTIVAL = document.body && document.body.getAttribute("data-page") === "festival";
  const PAGE_RAKHI = document.body && document.body.getAttribute("data-page") === "rakhi";
  const PAGE_NRI = document.body && document.body.getAttribute("data-page") === "nri";
  const PAGE_OCCASION = document.body && document.body.getAttribute("data-page") === "occasion";

  const RAKHI_CATEGORIES = ["combo"];
  const OCCASION_FILTERS = {
    "birthday-gifts": ["combo", "cakes", "flowers", "teddy", "toys"],
    "anniversary-gifts": ["combo", "cakes", "flowers", "teddy"],
    "wedding-gifts": ["combo", "flowers", "plants"],
    "housewarming-gifts": ["plants", "combo", "flowers"],
    "baby-shower-gifts": ["teddy", "toys", "combo"],
    "corporate-gifts": ["combo", "plants"],
    "congratulations-gifts": ["combo", "cakes", "flowers", "teddy"],
    "thank-you-gifts": ["flowers", "cakes", "combo", "plants"],
    "engagement-gifts": ["flowers", "cakes", "combo", "teddy"],
    "graduation-gifts": ["combo", "cakes", "flowers", "toys"],
    "teachers-day-gifts": ["flowers", "cakes", "plants", "combo", "teddy"],
    "christmas-gifts": ["cakes", "flowers", "plants", "chocolate bouquets", "dry fruit hampers", "combo", "teddy", "toys"],
    "new-year-gifts": ["cakes", "flowers", "combo", "dry fruit hampers", "plants", "teddy"],
    "gifts-for-men": ["shoes", "belts", "sunglasses", "clothes"],
    "gifts-for-women": ["jewellery", "flowers", "teddy", "sunglasses"],
    "gifts-for-kids": ["toys", "teddy"],
    "gifts-for-girlfriend": ["flowers", "cakes", "combo", "teddy"]
  };
  const OCCASION_CATEGORIES = PAGE_OCCASION
    ? OCCASION_FILTERS[document.body.getAttribute("data-occasion")] || null
    : null;
  /* Product names excluded from a recipient page. The men's page pulls the whole
     shoes/belts/sunglasses/clothes set, and those categories also hold women's
     sarees, a "Lady" boot and a sunglasses product named "for Women". */
  const OCCASION_EXCLUDES = {
    "gifts-for-men": /(saree|lady|women|heel)/i
  };
  const OCCASION_EXCLUDE = PAGE_OCCASION
    ? OCCASION_EXCLUDES[document.body.getAttribute("data-occasion")] || null
    : null;
  /* The homepage catalogue has 187+ products. Rendering all of them up front
     built a ~5,000-node page; reveal a 24-card batch and let "Load more" append
     the next batch instead. Category/occasion pages keep rendering their own
     smaller filtered sets in full. */
  const HOME_PAGE_SIZE = 24;
  const IS_HOME_GRID = !PAGE_CATEGORY && !PAGE_FESTIVAL && !PAGE_RAKHI && !PAGE_NRI && !PAGE_OCCASION;
  const productsMore = $("#productsMore");
  const productsMoreBtn = $("#productsMoreBtn");
  let homeVisible = HOME_PAGE_SIZE;
  let lastGridKey = "";
  let cart = loadCart();
  let activeFilter = "all";
  let searchQuery = "";
  (function () {
    const q = new URLSearchParams(location.search).get("q");
    if (q) {
      searchQuery = q;
      const si = document.getElementById("searchInput");
      if (si) si.value = q;
    }
  })();
  let appliedCoupon = null;

  function loadCart() {
    /* Only accept a plain object. A hand-edited or legacy value like "[1,2]" or
       "\"oops\"" parsed fine and then made cart[id] reads return characters,
       which rendered as garbage line items and broke totals. */
    try {
      const v = JSON.parse(localStorage.getItem(PRODUCTS_KEY));
      if (!v || typeof v !== "object" || Array.isArray(v)) return {};
      return v;
    } catch { return {}; }
  }

  function saveCart() {
    // Wrapped: a quota-exceeded or blocked localStorage (Safari private
    // browsing, disabled site data) used to throw out of addToCart, so the item
    // was added to the cart but the whole click handler aborted.
    try { localStorage.setItem(PRODUCTS_KEY, JSON.stringify(cart)); } catch {}
  }

  function formatPrice(n) {
    return CURRENCY + Number(n || 0).toLocaleString("en-IN");
  }

  function escAttr(s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function esc(s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function normEntry(e) {
    if (e && typeof e === "object") {
      return { qty: Math.max(0, parseInt(e.qty, 10) || 0), size: String(e.size || "") };
    }
    return { qty: Math.max(0, parseInt(e, 10) || 0), size: "" };
  }

  function stockOf(p) {
    return p && typeof p.stock === "number" && p.stock >= 0 ? p.stock : Infinity;
  }

  function sizeOf(p, requested, fallback) {
    const sizes = (p && p.sizes) || [];
    if (!sizes.length) return "";
    if (requested && sizes.includes(requested)) return requested;
    if (fallback && sizes.includes(fallback)) return fallback;
    return sizes[0];
  }

  function defaultSize(p) {
    const sizes = (p && p.sizes) || [];
    return sizes.length ? sizes[0] : "";
  }

  function hasSizePrices(p) {
    return !!(p && p.sizePrices && Object.keys(p.sizePrices).length);
  }

  function basePrice(p, size) {
    const base = (p && p.price) || 0;
    if (hasSizePrices(p) && size && p.sizePrices[size] != null) {
      return Number(p.sizePrices[size]) || base;
    }
    return base;
  }

  /* ---------- Reviews & ratings ----------
     Ratings and reviews are REAL: sourced per-product from data/reviews.json and
     rendered statically by seo/generate-products.js (aggregateRating + review[]
     schema included only when real reviews exist). The form below submits the
     review to WhatsApp for manual publishing. No fabricated ratings are shown.
  */
  function ratingLine() {
    return "";
  }
  function renderReviewSection() {
    // no-op: reviews are server-rendered per product page from data/reviews.json
  }
  function wireReviewForm() {
    const form = $("#reviewForm");
    if (!form || form.dataset.wired) return;
    form.dataset.wired = "1";
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = $("#rvName").value.trim() || "Anonymous";
      const rating = Number($("#rvRating").value) || 5;
      const comment = $("#rvText").value.trim();
      if (!comment) { toast("Please write a short review."); return; }
      const priceEl = $("#detailPrice");
      const price = priceEl ? priceEl.textContent.trim() : "";
      const productName = document.title.replace(/\s*[|\u2013\u2014-].*$/, "").trim() || "your order";
      const url =
        "https://api.whatsapp.com/send?phone=917088084046&text=" +
        encodeURIComponent(`Hi Giftora! I'd like to submit a review for ${productName} (${price}): rating ${rating}/5.\n"${comment}"\n- ${name}`);
      window.open(url, "_blank", "noopener");
      form.reset();
      toast("Thanks! Your review opens in WhatsApp for publishing.");
    });
  }

  /* ---------- Announcement bar ---------- */
  const ANNOUNCE_MSGS = [
    { icon: "🎁", text: "Free gift wrapping on every order" },
    { icon: "🚚", text: "Same-day delivery across the city" },
    { icon: "⚡", text: "Express delivery at just ₹99" },
  ];
  function initAnnounceBar() {
    let bar = document.getElementById("announceBar");
    if (!bar) {
      bar = document.createElement("div");
      bar.className = "announce-bar";
      bar.id = "announceBar";
      bar.innerHTML =
        '<div class="announce-bar-inner"><span class="abar-msg" id="abarMsg"></span></div>';
    }
    document.body.classList.add("announce-visible");
    const msgEl = $("#abarMsg") || bar.querySelector(".abar-msg");
    let i = 0;
    function show() {
      if (!msgEl) return;
      const m = ANNOUNCE_MSGS[i % ANNOUNCE_MSGS.length];
      msgEl.innerHTML = `<span>${m.icon}</span><span>${m.text}</span>`;
      i++;
    }
    show();
    setInterval(show, 4000);
  }

  /* ---------- Header / mobile search ---------- */
  function initHeaderSearch() {
    const desktopHost = document.querySelector(".nav-actions");
    if (desktopHost && !document.getElementById("headerSearch")) {
      const wrap = document.createElement("div");
      wrap.className = "header-search";
      wrap.id = "headerSearch";
      wrap.innerHTML =
        '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>' +
        '<input type="search" id="headerSearchInput" placeholder="Search gifts..." aria-label="Search gifts" autocomplete="off">';
      desktopHost.prepend(wrap);
    }

    const mobileHost = document.getElementById("navLinks");
    if (mobileHost && !document.getElementById("mobileSearch")) {
      const wrap = document.createElement("div");
      wrap.className = "mobile-search";
      wrap.id = "mobileSearch";
      wrap.innerHTML =
        '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>' +
        '<input type="search" id="mobileSearchInput" placeholder="Search gifts..." aria-label="Search gifts" autocomplete="off">';
      mobileHost.prepend(wrap);
    }

    const bind = (input) => {
      if (!input) return;
      input.addEventListener("input", () => {
        const q = input.value.trim();
        const dest = document.getElementById("searchInput");
        if (dest) {
          dest.value = q;
          searchQuery = q;
          dest.dispatchEvent(new Event("input", { bubbles: true }));
        } else if (q.length >= 2) {
          location.href = "/?q=" + encodeURIComponent(q);
        }
      });
      input.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          const q = input.value.trim();
          if (q) {
            const dest = document.getElementById("searchInput");
            if (dest) {
              dest.value = q;
              searchQuery = q;
              dest.dispatchEvent(new Event("input", { bubbles: true }));
              document.getElementById("shop") &&
                document.getElementById("shop").scrollIntoView({ behavior: "smooth" });
            } else {
              location.href = "/?q=" + encodeURIComponent(q);
            }
          }
        }
      });
    };
    bind($("#headerSearchInput"));
    bind($("#mobileSearchInput"));
  }

  /* ---------- Wishlist ---------- */
  const WL_KEY = "giftora_wishlist";
  function loadWishlist() { try { return JSON.parse(localStorage.getItem(WL_KEY)) || []; } catch { return []; } }
  function saveWishlist(list) { try { localStorage.setItem(WL_KEY, JSON.stringify(list)); } catch {} }
  function inWishlist(id) { return loadWishlist().includes(Number(id)); }
  function toggleWishlist(id) {
    let list = loadWishlist();
    const n = Number(id);
    list = list.includes(n) ? list.filter((x) => x !== n) : list.concat(n);
    saveWishlist(list);
    updateWishBadge();
    const d = $("#wishDrawer");
    if (d && d.classList.contains("open")) renderWishDrawer();
    return inWishlist(n);
  }
  function updateWishBadge() {
    const n = loadWishlist().length;
    const b = $("#wishBadge");
    if (b) { b.textContent = n; b.classList.toggle("hidden", n === 0); }
  }
  function wishHeartBtn(id, big) {
    const on = inWishlist(id);
    return `<button type="button" class="wish-heart${big ? " wish-heart-lg" : ""}${on ? " active" : ""}" data-wish="${id}" aria-label="Toggle wishlist">${on ? "♥" : "♡"}</button>`;
  }
  function initWishButton() {
    const actions = document.querySelector(".nav-actions");
    if (!actions || document.getElementById("wishBtn")) return;
    const b = document.createElement("button");
    b.type = "button";
    b.className = "cart-btn wish-btn";
    b.id = "wishBtn";
    b.setAttribute("aria-label", "Open wishlist");
    b.innerHTML = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg><span class="cart-badge hidden" id="wishBadge">0</span>';
    actions.insertBefore(b, actions.firstChild);
    b.addEventListener("click", openWishDrawer);
    updateWishBadge();
  }
  function initWishDrawer() {
    if (document.getElementById("wishDrawer")) return;
    const overlay = document.createElement("div");
    overlay.className = "cart-overlay";
    overlay.id = "wishOverlay";
    const aside = document.createElement("aside");
    aside.className = "cart-drawer wish-drawer";
    aside.id = "wishDrawer";
    aside.setAttribute("aria-label", "Wishlist");
    aside.innerHTML =
      '<div class="cart-header"><h3>❤️ My Wishlist</h3><button class="cart-close" id="wishClose" aria-label="Close wishlist">&times;</button></div>' +
      '<div class="cart-items" id="wishItems"></div>' +
      '<div class="cart-footer"><a class="btn btn-primary btn-block" href="/#shop">Browse Gifts</a></div>';
    document.body.appendChild(overlay);
    document.body.appendChild(aside);
    $("#wishClose").addEventListener("click", closeWishDrawer);
    overlay.addEventListener("click", closeWishDrawer);
    aside.addEventListener("click", (e) => {
      const btn = e.target.closest(".add-to-cart");
      if (btn && !btn.disabled && btn.dataset.id) {
        const id = Number(btn.dataset.id);
        const sel = aside.querySelector(`.product-size[data-size="${id}"]`);
        addToCart(id, sel ? sel.value : "");
        return;
      }
      const rm = e.target.closest("[data-wish-remove]");
      if (rm) {
        toggleWishlist(rm.dataset.wishRemove);
        renderWishDrawer();
      }
    });
  }
  function openWishDrawer() {
    initWishDrawer();
    $("#wishDrawer").classList.add("open");
    $("#wishOverlay").classList.add("open");
    lockScroll();
    renderWishDrawer();
  }
  function closeWishDrawer() {
    const d = $("#wishDrawer"), o = $("#wishOverlay");
    if (!d) return;
    d.classList.remove("open");
    o.classList.remove("open");
    unlockScroll();
  }
  function renderWishDrawer() {
    const el = $("#wishItems");
    if (!el) return;
    const list = loadWishlist();
    if (!list.length) {
      el.innerHTML = '<div class="cart-empty"><span class="cart-empty-icon">💝</span>Your wishlist is empty.<br>Tap the ♥ on any gift to save it.</div>';
      return;
    }
    el.innerHTML = list.map((id) => {
      const p = PRODUCTS.find((x) => x.id === Number(id));
      if (!p) return "";
      const size = p.sizes && p.sizes.length
        ? `<select class="cart-item-size" name="cart-size-${p.id}" data-size="${p.id}" aria-label="Size">${p.sizes.map((s) => {
            const sp = hasSizePrices(p) && p.sizePrices[s] != null ? ` (${formatPrice(p.sizePrices[s])})` : "";
            return `<option value="${escAttr(s)}">${escAttr(s)}${sp}</option>`;
          }).join("")}</select>`
        : "";
      const wishSize = defaultSize(p);
      return `<div class="cart-item">
        <div class="cart-item-thumb" style="background:${p.gradient}">${p.emoji}</div>
        <div class="cart-item-info">
          <p class="cart-item-name">${escAttr(p.name)}</p>
          <p class="cart-item-price">${displayPrice(p, wishSize)}</p>
          <div class="cart-item-row">${size}<button class="add-to-cart wish-add" data-id="${p.id}"${isDraft(p) ? " disabled" : ""}>${isDraft(p) ? "Coming Soon" : "Add to Cart"}</button></div>
        </div>
        <button class="cart-item-remove" data-wish-remove="${p.id}" aria-label="Remove from wishlist">✕</button>
      </div>`;
    }).join("");
  }

  /* ---------- Recently viewed ---------- */
  const RECENT_KEY = "giftora_recent";
  function trackRecent(id) {
    try {
      const list = JSON.parse(localStorage.getItem(RECENT_KEY) || "[]");
      const n = Number(id);
      localStorage.setItem(RECENT_KEY, JSON.stringify([n].concat(list.filter((x) => x !== n)).slice(0, 8)));
    } catch {}
  }
  function recentProducts() {
    try {
      const list = JSON.parse(localStorage.getItem(RECENT_KEY) || "[]");
      return list.map((id) => PRODUCTS.find((p) => p.id === Number(id))).filter(Boolean);
    } catch { return []; }
  }
  function renderRecent() {
    const wrap = $("#recentWrap");
    if (!wrap) return;
    const items = recentProducts();
    if (!items.length) return;
    const grid = $("#recentGrid");
    grid.innerHTML = items.map((p) => {
      const u = productPageUrl(p);
      return `<article class="product-card reveal">
        <div class="product-media" style="background:${p.gradient || "#f1f5f9"}">
          ${u ? `<a class="product-card-link" href="${u}" aria-label="View ${escAttr(p.name)}"><span class="product-emoji">${p.emoji || "🎁"}</span></a>` : `<span class="product-emoji">${p.emoji || "🎁"}</span>`}
        </div>
        <div class="product-info">
          <span class="product-category">${escAttr(p.category)}</span>
          ${u ? `<a class="product-card-link" href="${u}"><h3 class="product-name">${escAttr(p.name)}</h3></a>` : `<h3 class="product-name">${escAttr(p.name)}</h3>`}
          <div class="product-price"><span class="price">${displayPrice(p, defaultSize(p))}</span></div>
        </div>
      </article>`;
    }).join("");
    wrap.style.display = "";
    requestAnimationFrame(() => observeReveals());
  }

  /* ---------- Order tracking (local) ---------- */
  const ORDERS_KEY = "giftora_orders";
  function loadOrders() { try { return JSON.parse(localStorage.getItem(ORDERS_KEY)) || []; } catch { return []; } }
  function saveOrder(o) {
    try {
      const list = loadOrders();
      list.unshift(o);
      localStorage.setItem(ORDERS_KEY, JSON.stringify(list.slice(0, 20)));
    } catch {}
  }
  function orderStatus(o) {
    const age = Date.now() - new Date(o.date).getTime();
    if (age < 30 * 60 * 1000) return { label: "Order Placed", note: "We've received your order and a team member will confirm shortly.", step: 1 };
    if (age < 4 * 60 * 60 * 1000) return { label: "Order Confirmed", note: "Your gift is being prepared with gift wrapping 🎁", step: 2 };
    if (age < 24 * 60 * 60 * 1000) return { label: "Out for Delivery", note: "Your gift is on the way 🚚", step: 3 };
    return { label: "Delivered", note: "Delivered! We hope they loved it ❤️", step: 4 };
  }
  function initTrackPage() {
    const btn = $("#trackBtn");
    if (!btn) return;
    const run = (e) => {
      if (e) e.preventDefault();
      const input = $("#trackInput").value.trim().replace(/^#/, "");
      const out = $("#trackResult");
      const o = loadOrders().find((x) => String(x.orderId).replace(/^#/, "") === input);
      if (!o) {
        out.hidden = false;
        out.innerHTML = '<div class="track-none">We couldn\'t find that order on this device. Orders placed from this browser are stored here for tracking.</div>';
        return;
      }
      const st = orderStatus(o);
      const steps = [
        { l: "Placed", i: "📝" }, { l: "Confirmed", i: "🎁" }, { l: "Out for delivery", i: "🚚" }, { l: "Delivered", i: "✅" },
      ];
      out.hidden = false;
      out.innerHTML = `
        <div class="track-card">
          <div class="track-head">
            <div><h3>Order #${escAttr(o.orderId)}</h3><p class="track-meta">${escAttr(o.name || "Guest")} · ${new Date(o.date).toLocaleString("en-IN")} · ${formatPrice(o.total)}</p></div>
            <span class="track-status">${st.label}</span>
          </div>
          <div class="track-steps">
            ${steps.map((s, i) => `<div class="track-step${i + 1 <= st.step ? " done" : ""}"><span class="track-step-icon">${s.i}</span><span>${s.l}</span></div>`).join("")}
          </div>
          <p class="track-note">${st.note}</p>
        </div>`;
    };
    btn.addEventListener("click", run);
    const form = $("#trackForm");
    if (form) form.addEventListener("submit", run);
    const input = $("#trackInput");
    if (input) input.addEventListener("keydown", (e) => { if (e.key === "Enter") run(); });
  }

  let festivalDiscount = 0;
  let festivalProductIds = new Set();

  function isFestivalProduct(p) {
    return festivalProductIds.size === 0 || festivalProductIds.has(p.id);
  }

  function effPrice(p, size) {
    return festivalDiscount > 0 && isFestivalProduct(p) ? Math.round((basePrice(p, size) * (100 - festivalDiscount)) / 100) : basePrice(p, size);
  }

  function effOldPrice(p) {
    if (festivalDiscount <= 0 || !isFestivalProduct(p) || !p.oldPrice) return p.oldPrice || 0;
    return Math.round((p.oldPrice * (100 - festivalDiscount)) / 100);
  }

  function countItems() {
    return Object.values(cart).reduce((sum, e) => sum + normEntry(e).qty, 0);
  }

  function updateBadge() {
    const n = countItems();
    cartBadge.textContent = n;
    cartBadge.classList.toggle("hidden", n === 0);
    const mb = $("#mNavBadge");
    if (mb) {
      mb.textContent = n;
      mb.classList.toggle("hidden", n === 0);
    }
  }

  function cartTotal() {
    return Object.entries(cart).reduce((sum, [id, e]) => {
      const n = normEntry(e);
      const p = PRODUCTS.find((x) => x.id === Number(id));
      return sum + (p ? effPrice(p, n.size) * n.qty : 0);
    }, 0);
  }

  function festivalSaving() {
    if (festivalDiscount <= 0) return 0;
    return Object.entries(cart).reduce((sum, [id, e]) => {
      const n = normEntry(e);
      const p = PRODUCTS.find((x) => x.id === Number(id));
      return sum + (p ? (basePrice(p, n.size) - effPrice(p, n.size)) * n.qty : 0);
    }, 0);
  }

  function deliveryFee() {
    const el = $("#oMidnightDelivery");
    return el && el.checked ? MIDNIGHT_FEE : 0;
  }

  function grandTotal() {
    return cartTotal() + deliveryFee();
  }

  function couponDiscount() {
    return appliedCoupon ? Math.max(0, Number(appliedCoupon.discount) || 0) : 0;
  }

  function payableTotal() {
    return Math.max(0, grandTotal() - couponDiscount());
  }

  function setCouponMsg(text, ok) {
    if (!couponMsg) return;
    couponMsg.textContent = text;
    couponMsg.className = "coupon-msg" + (ok ? " ok" : " err");
  }

  async function applyCoupon(code, silent) {
    const trimmed = String(code || "").trim();
    if (!trimmed) {
      setCouponMsg("Please enter a coupon code.", false);
      return false;
    }
    if (!couponApplyBtn) return false;
    couponApplyBtn.disabled = true;
    if (!silent) {
      setCouponMsg("Checking...", true);
      couponMsg.classList.remove("err");
    }
    try {
      const res = await fetch("/api/coupon/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: trimmed, items: buildItems(), midnightDelivery: deliveryFee() > 0 }),
      }).then((r) => r.json());
      if (!res.success) {
        appliedCoupon = null;
        if (!silent) setCouponMsg(res.message || "Invalid coupon code.", false);
        renderOrderSummary();
        return false;
      }
      appliedCoupon = { code: res.code, discount: res.discount, label: res.label || "Coupon applied" };
      if (!silent) {
        setCouponMsg(`Coupon ${res.code} applied — ${res.label}.`, true);
        toast(`Coupon applied — ${res.label} ✓`);
      }
      if (couponInput) couponInput.value = res.code;
      renderOrderSummary();
      return true;
    } catch {
      appliedCoupon = null;
      if (!silent) setCouponMsg("Could not reach the server. Try again.", false);
      renderOrderSummary();
      return false;
    } finally {
      couponApplyBtn.disabled = false;
    }
  }

  function clearCoupon() {
    appliedCoupon = null;
    if (couponInput) couponInput.value = "";
    setCouponMsg("", false);
    renderOrderSummary();
  }

  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastEl._t);
    toastEl._t = setTimeout(() => toastEl.classList.remove("show"), 2400);
  }

  function lockScroll() {
    document.body.style.overflow = "hidden";
  }

  function unlockScroll() {
    document.body.style.overflow = "";
  }

  /* ---------- Cart drawer ---------- */
  function openCart() {
    cartDrawer.classList.add("open");
    cartOverlay.classList.add("open");
    lockScroll();
    renderCart();
  }

  function closeCart() {
    cartDrawer.classList.remove("open");
    cartOverlay.classList.remove("open");
    if (!checkoutModal.classList.contains("open")) unlockScroll();
  }

  /* ---------- Checkout modal ---------- */
  function openCheckout() {
    if (countItems() === 0) return;
    clearCoupon();
    checkoutForm.style.display = "";
    checkoutSuccess.hidden = true;
    checkoutForm.reset();
    const dateInput = $("#oDeliveryDate");
    if (dateInput) dateInput.min = new Date().toISOString().slice(0, 10);
    renderOrderSummary();
    loadPaymentConfig();
    checkoutModal.classList.add("open");
    checkoutOverlay.classList.add("open");
    lockScroll();
  }

  function closeCheckout() {
    checkoutModal.classList.remove("open");
    checkoutOverlay.classList.remove("open");
    if (!cartDrawer.classList.contains("open")) unlockScroll();
  }

  function renderOrderSummary() {
    const ids = Object.keys(cart);
    orderSummary.innerHTML = ids.map((id) => {
      const n = normEntry(cart[id]);
      const p = PRODUCTS.find((x) => x.id === Number(id));
      if (!p) return "";
      const size = n.size ? ` <span class="os-muted">(${escAttr(n.size)})</span>` : "";
      const thumbHtml = p.image
        ? `<img class="os-img" src="${p.image}"${dimAttr(p.image)} alt="${p.name}" loading="lazy" decoding="async">`
        : `<span class="os-emoji">${p.emoji || "🎁"}</span>`;
      return `
        <div class="os-row">
          ${thumbHtml}
          <span class="os-name">${p.name}${size} <span class="os-muted">&times; ${n.qty}</span></span>
          <span class="os-muted">${formatPrice(effPrice(p, n.size) * n.qty)}</span>
        </div>
      `;
    }).join("");
    const fee = deliveryFee();
    if (fee > 0) {
      orderSummary.innerHTML += `<div class="os-row"><span class="os-name">🌙 Midnight Delivery</span><span class="os-muted">${formatPrice(fee)}</span></div>`;
    }
    const disc = couponDiscount();
    if (appliedCoupon && disc > 0) {
      orderSummary.innerHTML += `<div class="os-row os-coupon-row"><span class="os-name">🎟️ Coupon ${appliedCoupon.code}</span><span class="os-muted">−${formatPrice(disc)}</span></div>`;
    }
    const saving = festivalSaving();
    checkoutTotal.textContent = formatPrice(payableTotal());
    const labels = [];
    if (saving > 0) labels.push(`${festivalDiscount}% off`);
    if (appliedCoupon && disc > 0) labels.push("coupon");
    checkoutTotal.previousElementSibling.textContent = labels.length ? `Total to pay (${labels.join(" + ")})` : "Total to pay";
  }

  function buildItems() {
    return Object.entries(cart).map(([id, e]) => {
      const n = normEntry(e);
      const p = PRODUCTS.find((x) => x.id === Number(id));
      if (!p) return null;
      return { id: Number(id), name: p.name, qty: n.qty, size: n.size, price: effPrice(p, n.size) };
    }).filter(Boolean);
  }

  async function placeOrder(payment, rzp) {
    const items = buildItems();
    const name = $("#oName").value.trim();
    const phone = $("#oPhone").value.trim();
    const emailEl = $("#oEmail");
    const email = emailEl ? emailEl.value.trim().slice(0, 150) : "";
    const messageEl = $("#oMessage");
    const message = messageEl ? messageEl.value.trim().slice(0, 500) : "";
    const address = $("#oAddress").value.trim();
    const city = $("#oCity").value.trim();
    const state = $("#oState").value.trim();
    const pincode = $("#oPincode").value.trim();
    const shippingAddress = [address, city, state, "PIN " + pincode].filter(Boolean).join(", ");
    const senderNameEl = $("#oSenderName");
    const senderPhoneEl = $("#oSenderPhone");
    const senderCityEl = $("#oSenderCity");
    const senderName = ((senderNameEl && senderNameEl.value.trim()) || name).slice(0, 100);
    const senderPhone = senderPhoneEl ? senderPhoneEl.value.trim().slice(0, 20) : "";
    const senderCity = senderCityEl ? senderCityEl.value.trim().slice(0, 100) : "";
    const deliveryDateEl = $("#oDeliveryDate");
    const midnightEl = $("#oMidnightDelivery");
    const deliveryDate = deliveryDateEl ? String(deliveryDateEl.value || "").slice(0, 20) : "";
    const midnightDelivery = !!(midnightEl && midnightEl.checked);
    const fee = midnightDelivery ? MIDNIGHT_FEE : 0;

    let vid = "";
    try { vid = localStorage.getItem("giftora_vid") || ""; } catch {}

    const payload = {
      name,
      phone,
      email,
      message,
      address: shippingAddress,
      payment,
      items,
      deliveryDate,
      midnightDelivery,
      midnightFee: fee,
      coupon: appliedCoupon ? appliedCoupon.code : "",
      total: payableTotal(),
      vid,
      senderName,
      senderPhone,
      senderCity,
    };
    if (rzp) {
      payload.razorpayOrderId = rzp.orderId;
      payload.razorpayPaymentId = rzp.paymentId;
      payload.razorpaySignature = rzp.signature;
    }

    placeOrderBtn.disabled = true;
    placeOrderBtn.textContent = "Placing order...";

    try {
      const res = await fetch("/api/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      }).then((r) => r.json());

      if (!res.success) {
        throw new Error(res.message || "Order failed");
      }

      successOrderId.textContent = "#" + res.orderId;
      const scHead = checkoutSuccess.querySelector("h3");
      if (scHead) scHead.textContent = "Order Placed Successfully!";
      const emailNote = document.getElementById("successEmailNote");
      if (emailNote) emailNote.hidden = !email;
      saveOrder({ orderId: String(res.orderId), name: name || "", phone: phone || "", total: payableTotal(), date: new Date().toISOString(), payment, senderName });
      try {
        window.gtag && window.gtag("event", "purchase", {
          currency: "INR",
          value: Number(payload.total) || 0,
          transaction_id: "giftora-" + res.orderId,
          items: items.map((it) => ({
            item_id: String(it.id),
            item_name: it.name || "Item",
            price: Number(it.price) || 0,
            quantity: Number(it.qty) || 1,
          })),
        });
      } catch (e) {}
      const waTrack = checkoutSuccess.querySelector(".wa-track");
      if (!waTrack) {
        const a = document.createElement("a");
        a.className = "btn btn-outline wa-track";
        a.href = "https://api.whatsapp.com/send?phone=917088084046&text=" + encodeURIComponent("Hi Giftora! Please send me an update on order #" + res.orderId);
        a.target = "_blank";
        a.rel = "noopener";
        a.textContent = "Track on WhatsApp";
        checkoutSuccess.insertBefore(a, checkoutSuccess.querySelector("#successDone"));
      }
      const reviewCta = checkoutSuccess.querySelector(".review-cta");
      if (!reviewCta) {
        const r = document.createElement("a");
        r.className = "btn btn-outline review-cta";
        r.href = "https://g.page/r/CQhpBDoWy2JREBM/review";
        r.target = "_blank";
        r.rel = "noopener";
        r.textContent = "Leave a Google review";
        r.addEventListener("click", () => {
          try { localStorage.setItem("giftoraReviewClicked", "1"); } catch (e) {}
          try { window.gtag && window.gtag("event", "review_prompt_click"); } catch (e) {}
        });
        checkoutSuccess.insertBefore(r, checkoutSuccess.querySelector("#successDone"));
      }
      checkoutForm.style.display = "none";
      checkoutSuccess.hidden = false;
      cart = {};
      saveCart();
      updateBadge();
      renderCart();
      clearCoupon();
    } catch (e) {
      toast(e.message || "Could not reach the server. Please try again.");
    } finally {
      placeOrderBtn.disabled = false;
      placeOrderBtn.textContent = "Place Order";
    }
  }

  let rzpScriptPromise = null;
  function loadRazorpay() {
    if (window.Razorpay) return Promise.resolve();
    if (rzpScriptPromise) return rzpScriptPromise;
    rzpScriptPromise = new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = "https://checkout.razorpay.com/v1/checkout.js";
      s.async = true;
      s.onload = () => resolve();
      s.onerror = () => { rzpScriptPromise = null; reject(new Error("Could not load payment gateway.")); };
      document.head.appendChild(s);
    });
    return rzpScriptPromise;
  }

  async function startOnlinePayment(method) {
    const items = buildItems();
    if (!items.length) { toast("Your cart is empty."); return; }
    placeOrderBtn.disabled = true;
    placeOrderBtn.textContent = "Connecting to payment...";
    try {
      const res = await fetch("/api/payment/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items, coupon: appliedCoupon ? appliedCoupon.code : "" }),
      }).then((r) => r.json());
      if (!res.success) throw new Error(res.message || "Could not start payment.");

      if (res.zeroPay) {
        placeOrderBtn.textContent = "Placing order...";
        await placeOrder(method, null);
        return;
      }

      await loadRazorpay();
    const name = $("#oName").value.trim();
    const phone = $("#oPhone").value.trim();
      const rzp = new window.Razorpay({
        key: res.key,
        amount: res.amount,
        currency: "INR",
        name: "Giftora",
        description: "Gift order " + (res.receipt || ""),
        order_id: res.orderId,
        prefill: { name: name || "", contact: phone || "" },
        theme: { color: "#c2410c" },
        handler: (r) => {
          placeOrder(method, {
            orderId: r.razorpay_order_id,
            paymentId: r.razorpay_payment_id,
            signature: r.razorpay_signature,
          });
        },
        modal: { ondismiss: () => { placeOrderBtn.disabled = false; placeOrderBtn.textContent = "Place Order"; } },
      });
      rzp.on("payment.failed", (resp) => {
        placeOrderBtn.disabled = false;
        placeOrderBtn.textContent = "Place Order";
        const desc = resp && resp.error && (resp.error.description || resp.error.reason);
        toast("Payment failed" + (desc ? ": " + desc : "") + ". Please try again.");
      });
      rzp.open();
    } catch (e) {
      placeOrderBtn.disabled = false;
      placeOrderBtn.textContent = "Place Order";
      toast(e.message || "Could not start payment. Try UPI or Card.");
    }
  }

  async function submitOrder() {
    const items = buildItems();
    if (!items.length) {
      toast("Your cart is empty.");
      return;
    }
    const name = $("#oName").value.trim();
    const phone = $("#oPhone").value.trim();
    const address = $("#oAddress").value.trim();
    const city = $("#oCity").value.trim();
    const state = $("#oState").value.trim();
    const pincode = $("#oPincode").value.trim();
    if (!name || !phone || !address || !city || !state || !pincode) {
      toast("Please fill in all details and try again.");
      return;
    }
    const dateEl = $("#oDeliveryDate");
    if (!dateEl || !dateEl.value) {
      toast("Please choose a delivery date.");
      return;
    }
    const emailEl = $("#oEmail");
    const email = emailEl ? emailEl.value.trim().slice(0, 150) : "";
    if (email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
      toast("Please enter a valid email address for your confirmation.");
      return;
    }
    const payment = document.querySelector('input[name="payment"]:checked')?.value || "UPI";
    if (payment === "UPI QR") {
      await startDirectUpi();
    } else {
      await startOnlinePayment(payment);
    }
  }

  /* Pages without the checkout modal (e.g. vendors.html) ship none of these
     nodes. Wire them up individually so a missing modal can never abort the
     rest of this IIFE and take the mobile bottom nav down with it. */
  if (checkoutBtn) checkoutBtn.addEventListener("click", openCheckout);
  if (checkoutClose) checkoutClose.addEventListener("click", closeCheckout);
  if (checkoutOverlay) checkoutOverlay.addEventListener("click", closeCheckout);
  if (couponApplyBtn) {
    couponApplyBtn.addEventListener("click", () => applyCoupon(couponInput ? couponInput.value : ""));
  }
  if (couponInput) {
    couponInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        applyCoupon(couponInput.value);
      }
    });
  }
  const midnightEl = $("#oMidnightDelivery");
  if (midnightEl) midnightEl.addEventListener("change", renderOrderSummary);
  const dateEl = $("#oDeliveryDate");
  if (dateEl) dateEl.addEventListener("change", renderOrderSummary);
  if (successDone) {
    successDone.addEventListener("click", () => {
      closeCheckout();
      closeCart();
      toast("Thank you for your order! 🎉");
    });
  }
  if (checkoutForm) {
    checkoutForm.addEventListener("submit", (e) => {
      e.preventDefault();
      submitOrder();
    });
  }

  async function startDirectUpi() {
    if (!upiConfig || !upiConfig.upiId) {
      toast("UPI payments are unavailable right now.");
      return;
    }
    const amt = payableTotal();
    upiAmount.textContent = formatPrice(amt);
    upiIdText.textContent = upiConfig.upiId;
    const uri = upiPayUri();
    if (typeof qrcode === "function") {
      const qr = qrcode(0, "M");
      qr.addData(uri);
      qr.make();
      upiQr.src = qr.createDataURL(8, 2);
    } else {
      upiQr.src = "https://api.qrserver.com/v1/create-qr-code/?size=260x260&data=" + encodeURIComponent(uri);
    }
    upiQr.alt = "UPI QR code for " + formatPrice(amt);
    const officialWrap = document.getElementById("upiOfficialWrap");
    const officialQr = document.getElementById("upiOfficialQr");
    if (officialWrap && officialQr) {
      if (upiConfig.qrImage) {
        officialQr.src = upiConfig.qrImage;
        officialWrap.hidden = false;
      } else {
        officialWrap.hidden = true;
      }
    }
    upiAutoLock = false;
    ensureUpiDeepLinkButton();
    upiQr.style.cursor = "pointer";
    upiQr.title = "Tap to open in your UPI app";
    upiQr.onclick = (e) => {
      e.preventDefault();
      armUpiDeepLink();
    };
    upiOverlay.classList.add("open");
    upiModal.classList.add("open");
    lockScroll();
  }

  function upiPayUri() {
    if (!upiConfig || !upiConfig.upiId) return "";
    const amt = payableTotal();
    return "upi://pay?pa=" + upiConfig.upiId +
      "&pn=" + encodeURIComponent(upiConfig.payeeName || "Giftora") +
      "&am=" + Math.round(amt) + "&cu=INR" +
      "&tn=" + encodeURIComponent("Giftora");
  }

  function armUpiDeepLink() {
    if (!upiConfig || !upiConfig.upiId) return;
    const uri = upiPayUri();
    if (!uri) return;
    const payload = JSON.stringify({
      name: $("#oName") ? $("#oName").value.trim() : "",
      phone: $("#oPhone") ? $("#oPhone").value.trim() : "",
      address: $("#oAddress") ? $("#oAddress").value.trim() : "",
      city: $("#oCity") ? $("#oCity").value.trim() : "",
      state: $("#oState") ? $("#oState").value.trim() : "",
      pincode: $("#oPincode") ? $("#oPincode").value.trim() : "",
      deliveryDate: $("#oDeliveryDate") ? String($("#oDeliveryDate").value || "").slice(0, 20) : "",
      midnightDelivery: !!(document.getElementById("oMidnightDelivery") && document.getElementById("oMidnightDelivery").checked),
    });
    try { sessionStorage.setItem("giftora_upi_pending", payload); } catch {}
    try { sessionStorage.setItem("giftora_upi_coupon", appliedCoupon ? appliedCoupon.code : ""); } catch {}
    window.location.href = uri;
  }

  function upiAutoConfirm() {
    if (upiAutoLock) return;
    upiAutoLock = true;
    let saved = null;
    let savedCoupon = "";
    try { saved = sessionStorage.getItem("giftora_upi_pending"); } catch {}
    try { sessionStorage.removeItem("giftora_upi_pending"); } catch {}
    try { savedCoupon = sessionStorage.getItem("giftora_upi_coupon"); sessionStorage.removeItem("giftora_upi_coupon"); } catch {}
    if (saved) {
      let f = null;
      try { f = JSON.parse(saved); } catch {}
      if (!checkoutModal.classList.contains("open")) openCheckout();
      closeUpi();
      if (f) {
        if ($("#oName")) $("#oName").value = f.name || "";
        if ($("#oPhone")) $("#oPhone").value = f.phone || "";
        if ($("#oAddress")) $("#oAddress").value = f.address || "";
        if ($("#oCity")) $("#oCity").value = f.city || "";
        if ($("#oState")) $("#oState").value = f.state || "";
        if ($("#oPincode")) $("#oPincode").value = f.pincode || "";
        if ($("#oDeliveryDate")) $("#oDeliveryDate").value = f.deliveryDate || "";
        if ($("#oMidnightDelivery")) $("#oMidnightDelivery").checked = !!f.midnightDelivery;
        renderOrderSummary();
      }
      if (savedCoupon) {
        applyCoupon(savedCoupon, true).then(() => placeOrder("UPI QR", null));
      } else {
        placeOrder("UPI QR", null);
      }
    }
  }

  function onUpiReturn() {
    if (upiAutoLock) return;
    let pending = false;
    try { pending = !!sessionStorage.getItem("giftora_upi_pending"); } catch {}
    if (pending) upiAutoConfirm();
  }

  window.addEventListener("pageshow", onUpiReturn);
  window.addEventListener("focus", onUpiReturn);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") onUpiReturn();
  });

  function ensureUpiDeepLinkButton() {
    if (document.getElementById("upiOpenBtn")) return;
    const wrap = document.querySelector("#upiModal .upi-body");
    if (!wrap) return;
    const btn = document.createElement("a");
    btn.id = "upiOpenBtn";
    btn.className = "btn btn-outline upi-open-btn";
    btn.href = "#";
    btn.setAttribute("role", "button");
    btn.textContent = "Open in UPI App";
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      armUpiDeepLink();
    });
    wrap.appendChild(btn);
  }

  function closeUpi() {
    upiModal.classList.remove("open");
    upiOverlay.classList.remove("open");
    try { sessionStorage.removeItem("giftora_upi_pending"); } catch {}
    if (!checkoutModal.classList.contains("open") && !cartDrawer.classList.contains("open")) unlockScroll();
  }

  if (upiClose) upiClose.addEventListener("click", closeUpi);
  if (upiOverlay) upiOverlay.addEventListener("click", closeUpi);
  if (upiPaidBtn) {
    upiPaidBtn.addEventListener("click", () => {
      closeUpi();
      placeOrder("UPI QR", null);
    });
  }

  const paymentMethods = document.getElementById("paymentMethods");
  let paymentEnabled = false;
  let upiConfig = null;
  let upiAutoLock = false;
  async function loadPaymentConfig() {
    try {
      const r = await fetch("/api/payment/config");
      const d = await r.json();
      paymentEnabled = !!(d && d.enabled);
    } catch {
      paymentEnabled = false;
    }
    try {
      const r = await fetch("/api/upi/config");
      const d = await r.json();
      upiConfig = d && d.enabled ? d : null;
    } catch {
      upiConfig = null;
    }
    if (!paymentMethods) return;
    paymentMethods.querySelectorAll(".payment-option").forEach((opt) => {
      const inp = opt.querySelector("input");
      if (!inp) return;
      const val = inp.value;
      const isDirectUpi = val === "UPI QR";
      const available = isDirectUpi ? !!upiConfig : paymentEnabled;
      inp.disabled = !available;
      opt.classList.toggle("disabled", !available);
    });
    if (!paymentEnabled && !upiConfig && !paymentMethods.querySelector(".payment-note")) {
      const note = document.createElement("p");
      note.className = "payment-note";
      note.textContent = "Online payments are currently unavailable — please try again later.";
      paymentMethods.appendChild(note);
    }
  }
  if (paymentMethods) {
    paymentMethods.addEventListener("change", (e) => {
      paymentMethods.querySelectorAll(".payment-option").forEach((opt) => {
        opt.classList.toggle("selected", opt.querySelector("input").checked);
      });
    });
  }

  /* ---------- Products ---------- */
  function slugify(s) {
    return String(s).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  }

  function productPageUrl(p) {
    const dynamic = "/product.html?id=" + p.id;
    if (!window.GIFT_PRODUCT_PAGES) return dynamic;
    const slug = slugify(p.name);
    return window.GIFT_PRODUCT_PAGES.includes(slug) ? "/products/" + slug + ".html" : dynamic;
  }

  function shortDesc(p) {
    const d = (p && p.description) ? p.description : "";
    return d.length > 130 ? d.slice(0, 127).trimEnd() + "..." : d;
  }

  function isDraft(p) {
    return !!(p && !(Number(p.price) > 0));
  }

  function displayPrice(p, size) {
    return isDraft(p) ? "Price coming soon" : formatPrice(effPrice(p, size));
  }

  function cardHTML(p) {
    const discount = p.oldPrice ? Math.round((1 - p.price / p.oldPrice) * 100) : 0;
    const badge = PAGE_CATEGORY === "special" && discount > 0 ? `${discount}% OFF` : p.badge;
    const stock = stockOf(p);
    const oos = stock <= 0;
    const draft = isDraft(p);
    const lowStock = !oos && !draft && stock !== Infinity && stock <= 5;
    const startSize = defaultSize(p);
    const showOld = !draft && !!p.oldPrice && (!hasSizePrices(p) || Number(p.sizePrices[startSize]) === Number(p.price));
    const addControl = draft
      ? `<button class="add-to-cart" data-id="${p.id}" disabled>Coming Soon</button>`
      : oos
        ? `<button class="add-to-cart" data-id="${p.id}" disabled>Out of Stock</button>`
        : `${p.sizes && p.sizes.length ? sizeSelectHtml(p) : ""}<button class="add-to-cart" data-id="${p.id}">Add to Cart</button>`;
    return `
      <article class="product-card reveal">
        <div class="product-media" style="background:${p.gradient || "#f1f5f9"}">
          ${badge ? `<span class="product-badge${badge === "Premium" ? " premium" : ""}">${badge}</span>` : ""}
          ${wishHeartBtn(p.id)}
          ${p.image
            ? `${productPageUrl(p) ? `<a class="product-card-link" href="${productPageUrl(p)}" aria-label="View ${p.name}"><img class="product-img" src="${p.image}"${dimAttr(p.image)} alt="${p.name}" loading="lazy" decoding="async"></a>` : `<img class="product-img" src="${p.image}"${dimAttr(p.image)} alt="${p.name}" loading="lazy" decoding="async">`}`
            : `${productPageUrl(p) ? `<a class="product-card-link" href="${productPageUrl(p)}" aria-label="View ${p.name}"><span class="product-emoji">${p.emoji || "🎁"}</span></a>` : `<span class="product-emoji">${p.emoji || "🎁"}</span>`}`}
        </div>
        <div class="product-info">
          <span class="product-category">${p.category}</span>
          ${productPageUrl(p)
            ? `<a class="product-card-link" href="${productPageUrl(p)}"><h3 class="product-name">${p.name}</h3></a>`
            : `<h3 class="product-name">${p.name}</h3>`}
          ${p.description ? `<p class="product-desc">${escAttr(shortDesc(p))}</p>` : ""}
          <div class="product-rating">${ratingLine(p)}</div>
          <div class="product-price">
            <span class="price">${displayPrice(p, startSize)}</span>
            ${showOld ? `<span class="old-price">${formatPrice(effOldPrice(p))}</span>` : ""}
          </div>
          ${lowStock ? `<span class="stock-note">Only ${stock} left</span>` : ""}
          <div class="product-buy">${addControl}</div>
        </div>
      </article>
    `;
  }

  /* Build the product grid in idle chunks so the main thread yields between
     batches. Each batch is appended to the DOM right after it is built, so
     one large 117-card insert + layout pass is replaced by many small ones
     (cuts the throttle-amplified style/layout long task). A render token
     stops a stale render that a filter/search re-render superseded. */
  let renderToken = 0;
  function renderProducts(appendFrom) {
    if (!allGrids.length) return;
    const query = searchQuery.trim().toLowerCase();
    const base = PRODUCTS.filter((p) => {
      const matchPage = PAGE_FESTIVAL
        ? festivalProductIds.size === 0 || festivalProductIds.has(p.id)
        : PAGE_RAKHI || PAGE_NRI
          ? RAKHI_CATEGORIES.includes(p.category)
          : PAGE_OCCASION
            ? OCCASION_CATEGORIES === null || OCCASION_CATEGORIES.includes(p.category)
            : !PAGE_CATEGORY
              ? true
              : PAGE_CATEGORY === "special"
                ? p.oldPrice > 0
                : p.category === PAGE_CATEGORY;
      const matchCat = activeFilter === "all" || p.category === activeFilter;
      const matchExclude = OCCASION_EXCLUDE ? !OCCASION_EXCLUDE.test(p.name) : true;
      const matchQuery = !query || p.name.toLowerCase().includes(query) || p.category.includes(query);
      return matchPage && matchCat && matchQuery && matchExclude;
    });

    const token = ++renderToken;
    let matched = 0;
    const hasGenderGrids = allGrids.some((g) => g.getAttribute("data-gender"));
    const gridKey = query + "|" + activeFilter + "|" + PRODUCTS.length;
    let appendMode = Number(appendFrom) > 0 && IS_HOME_GRID;
    if (gridKey !== lastGridKey) {
      lastGridKey = gridKey;
      homeVisible = HOME_PAGE_SIZE;
      appendMode = false;
    }
    if (!appendMode && productsMore) productsMore.hidden = true;
    else if (appendMode && productsMore) productsMore.hidden = true;

    allGrids.forEach((grid) => {
      const want = grid.getAttribute("data-gender") || "";
      /* A gender-scoped grid takes only products explicitly tagged with that
         gender. A page that has such grids splits the catalogue between them, so
         its ungendered grid lists only the untagged remainder -- that way every
         product is rendered exactly once. A page with no gender-scoped grid (all
         other category pages) keeps listing everything. This matters because the
         admin has no gender field, so untagged products are the norm and used to
         be dropped from jewellery.html entirely. */
      const list = want
        ? base.filter((p) => (p.gender || "") === want && p.gender)
        : hasGenderGrids
          ? base.filter((p) => !p.gender)
          : base;
      matched += list.length;
      const isHomeGrid = IS_HOME_GRID && grid === productsGrid;
      const doAppend = appendMode && isHomeGrid && grid.children.length > 0;
      if (!doAppend) grid.innerHTML = "";

      const startIdx = doAppend ? Math.max(0, parseInt(appendFrom, 10) || 0) : 0;
      const limit = isHomeGrid ? Math.min(Math.max(homeVisible, startIdx), list.length) : list.length;
      const batch = 5;
      let idx = startIdx;

      function step() {
        if (token !== renderToken) return;
        const end = Math.min(idx + batch, limit);
        let html = "";
        for (; idx < end; idx++) html += cardHTML(list[idx]);
        if (html) grid.insertAdjacentHTML("beforeend", html);
        if (idx < limit) {
          if (typeof requestIdleCallback === "function") {
            requestIdleCallback(step, { timeout: 30 });
          } else {
            setTimeout(step, 0);
          }
        } else {
          if (!list.length && want && matched > 0) {
            const note = document.createElement("p");
            note.className = "empty-state";
            note.textContent = want === "men"
              ? "Pieces for him are being hand-picked right now \u2014 please check back shortly."
              : "Pieces for her are being hand-picked right now \u2014 please check back shortly.";
            grid.appendChild(note);
          }
          if (productsMore) {
            const remaining = isHomeGrid ? Math.max(0, list.length - limit) : 0;
            if (remaining > 0) {
              productsMore.hidden = false;
              if (productsMoreBtn) {
                productsMoreBtn.textContent = "Load more gifts (" + remaining + " remaining)";
              }
            } else if (isHomeGrid) {
              productsMore.hidden = true;
            }
          }
          requestAnimationFrame(() => observeReveals());
        }
      }
      step();
    });

    if (emptyState) emptyState.hidden = matched > 0;
  }

  function observeReveals() {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("visible");
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.12 });
    $$(".reveal:not(.visible)").forEach((el) => io.observe(el));
  }

  function addToCart(id, size) {
    const p = PRODUCTS.find((x) => x.id === Number(id));
    if (!p) return;
    if (isDraft(p)) {
      toast(`${p.name} is coming soon`);
      return;
    }
    const n = normEntry(cart[Number(id)]);
    const cap = stockOf(p);
    if (cap <= 0) {
      toast(`${p.name} is out of stock`);
      return;
    }
    if (cap !== Infinity && n.qty >= cap) {
      toast(`Only ${cap} of ${p.name} in stock`);
      return;
    }
    cart[Number(id)] = { qty: n.qty + 1, size: sizeOf(p, size, n.size) };
    saveCart();
    updateBadge();
    toast(`${p.name} added to cart`);
    animateCartBtn();
  }

  window.Giftora = {
    addToCart: (id, size) => addToCart(Number(id), size),
    addToCartQty: (id, qty, size) => {
      const p = PRODUCTS.find((x) => x.id === Number(id));
      if (!p) return;
      if (isDraft(p)) {
        toast(`${p.name} is coming soon`);
        return;
      }
      const n = normEntry(cart[Number(id)]);
      const cap = stockOf(p);
      let add = Math.max(1, parseInt(qty, 10) || 1);
      if (cap <= 0) {
        toast(`${p.name} is out of stock`);
        return;
      }
      if (cap !== Infinity && n.qty + add > cap) {
        add = Math.max(0, cap - n.qty);
        if (add <= 0) {
          toast(`Only ${cap} of ${p.name} in stock`);
          return;
        }
        toast(`Only ${cap} of ${p.name} in stock — added ${add}`);
      }
      cart[Number(id)] = { qty: n.qty + add, size: sizeOf(p, size, n.size) };
      saveCart();
      updateBadge();
      toast(`${p.name} added to cart`);
      animateCartBtn();
    },
    updateCatalog: (products) => {
      if (Array.isArray(products)) PRODUCTS = products;
    },
    openCart,
  };

  function animateCartBtn() {
    cartBtn.style.transform = "scale(1.15)";
    setTimeout(() => (cartBtn.style.transform = ""), 200);
  }

  function changeQty(id, delta) {
    const p = PRODUCTS.find((x) => x.id === Number(id));
    const n = normEntry(cart[id]);
    const cap = p ? stockOf(p) : Infinity;
    let next = n.qty + delta;
    if (delta > 0 && cap !== Infinity && next > cap) {
      next = cap;
      if (n.qty >= cap) {
        toast(`Only ${cap} of ${p.name} in stock`);
        return;
      }
    }
    if (next <= 0) delete cart[id];
    else cart[id] = { qty: next, size: n.size };
    saveCart();
    updateBadge();
    renderCart();
  }

  function removeItem(id) {
    delete cart[id];
    saveCart();
    updateBadge();
    renderCart();
  }

  function renderCart() {
    const ids = Object.keys(cart);
    if (ids.length === 0) {
      cartItemsEl.innerHTML = `<div class="cart-empty"><span class="cart-empty-icon">🎁</span>Your cart is empty.<br>Add a gift to get started.</div>`;
      cartTotalEl.textContent = `${CURRENCY}0`;
      checkoutBtn.style.display = "none";
      return;
    }
    checkoutBtn.style.display = "";
    cartItemsEl.innerHTML = ids.map((id) => {
      const n = normEntry(cart[id]);
      const p = PRODUCTS.find((x) => x.id === Number(id));
      if (!p) return "";
      const size = p.sizes && p.sizes.length
        ? `<select class="cart-item-size" name="cart-size-${id}" data-size="${id}" aria-label="Size">
             ${p.sizes.map((s) => {
               const sp = hasSizePrices(p) && p.sizePrices[s] != null ? ` (${formatPrice(p.sizePrices[s])})` : "";
               return `<option value="${escAttr(s)}"${s === n.size ? " selected" : ""}>${escAttr(s)}${sp}</option>`;
             }).join("")}
           </select>`
        : "";
      return `
        <div class="cart-item">
          <div class="cart-item-thumb" style="background:${p.gradient}">${p.image ? `<img class="cart-item-img" src="${p.image}"${dimAttr(p.image)} alt="${p.name}" decoding="async">` : p.emoji}</div>
          <div class="cart-item-info">
            <p class="cart-item-name">${p.name}</p>
            <p class="cart-item-price">${formatPrice(effPrice(p, n.size))}</p>
            <div class="cart-item-row">${size}<div class="cart-item-qty">
              <button class="qty-btn" data-action="dec" data-id="${p.id}">−</button>
              <span>${n.qty}</span>
              <button class="qty-btn" data-action="inc" data-id="${p.id}">+</button>
            </div></div>
          </div>
          <button class="cart-item-remove" data-action="remove" data-id="${p.id}" aria-label="Remove">✕</button>
        </div>
      `;
    }).join("");
    cartTotalEl.textContent = formatPrice(cartTotal());
    const saving = festivalSaving();
    const discountEl = $("#cartDiscount");
    if (discountEl) {
      if (saving > 0) {
        discountEl.textContent = `Festival discount ${festivalDiscount}% applied — you save ${formatPrice(saving)}`;
        discountEl.style.display = "";
      } else {
        discountEl.style.display = "none";
      }
    }
    if (checkoutModal && checkoutModal.classList.contains("open")) renderOrderSummary();
  }

  function sizeSelectHtml(p) {
    return `<select class="product-size" name="product-size-${p.id}" data-size="${p.id}" aria-label="Size of ${escAttr(p.name)}">
      ${(p.sizes || []).map((s) => {
        const sp = hasSizePrices(p) && p.sizePrices[s] != null ? ` (${formatPrice(p.sizePrices[s])})` : "";
        return `<option value="${escAttr(s)}">${escAttr(s)}${sp}</option>`;
      }).join("")}
    </select>`;
  }

  /* ---------- Event wiring ---------- */
  document.addEventListener("click", (e) => {
    const w = e.target.closest("[data-wish]");
    if (!w) return;
    e.preventDefault();
    const active = toggleWishlist(w.dataset.wish);
    $$(`[data-wish="${w.dataset.wish}"]`).forEach((h) => {
      h.classList.toggle("active", active);
      h.innerHTML = active ? "♥" : "♡";
    });
    toast(active ? "Added to wishlist ♥" : "Removed from wishlist");
  });

  allGrids.forEach((grid) => {
    grid.addEventListener("click", (e) => {
      const btn = e.target.closest(".add-to-cart");
      if (!btn || btn.disabled) return;
      const id = Number(btn.dataset.id);
      const sel = grid.querySelector(`.product-size[data-size="${id}"]`);
      addToCart(id, sel ? sel.value : "");
    });

    grid.addEventListener("change", (e) => {
      const sel = e.target.closest(".product-size");
      if (!sel) return;
      const card = sel.closest(".product-card");
      const p = PRODUCTS.find((x) => x.id === Number(sel.dataset.size));
      if (!p || !card) return;
      const priceEl = card.querySelector(".price");
      const oldEl = card.querySelector(".old-price");
      if (priceEl) priceEl.textContent = formatPrice(effPrice(p, sel.value));
      if (oldEl) {
        const onBase = !hasSizePrices(p) || Number(p.sizePrices[sel.value]) === Number(p.price);
        oldEl.style.display = onBase ? "" : "none";
      }
    });
  });

  cartItemsEl.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-action]");
    if (!btn) return;
    const id = Number(btn.dataset.id);
    const action = btn.dataset.action;
    if (action === "inc") changeQty(id, 1);
    if (action === "dec") changeQty(id, -1);
    if (action === "remove") removeItem(id);
  });

  cartItemsEl.addEventListener("change", (e) => {
    const sel = e.target.closest(".cart-item-size");
    if (!sel) return;
    const id = Number(sel.dataset.size);
    const n = normEntry(cart[id]);
    cart[id] = { qty: n.qty, size: sel.value };
    saveCart();
    renderCart();
    if (checkoutModal && checkoutModal.classList.contains("open")) renderOrderSummary();
  });

  if (productsMoreBtn) {
    productsMoreBtn.addEventListener("click", () => {
      const previous = homeVisible;
      homeVisible += HOME_PAGE_SIZE;
      if (productsMore) productsMore.hidden = true;
      renderProducts(previous);
    });
  }

  if (filterBtns) {
    filterBtns.addEventListener("click", (e) => {
      const btn = e.target.closest(".filter-btn");
      if (!btn) return;
      activeFilter = btn.dataset.filter;
      $$(".filter-btn").forEach((b) => b.classList.toggle("active", b === btn));
      renderProducts();
    });
  }

  if (searchInput) {
    searchInput.addEventListener("input", (e) => {
      searchQuery = e.target.value;
      renderProducts();
    });
  }

  document.querySelectorAll('[data-filter]').forEach((el) => {
    el.addEventListener("click", () => {
      if (el.dataset.filter) {
        activeFilter = el.dataset.filter;
        $$(".filter-btn").forEach((b) => b.classList.toggle("active", b.dataset.filter === activeFilter));
      }
    });
  });

  cartBtn.addEventListener("click", openCart);
  cartClose.addEventListener("click", closeCart);
  cartOverlay.addEventListener("click", closeCart);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeCheckout();
      closeCart();
    }
  });

  menuToggle.addEventListener("click", () => {
    navLinks.classList.toggle("open");
  });
  navLinks.addEventListener("click", () => navLinks.classList.remove("open"));

  const currentPage = location.pathname.split("/").pop() || "/";
  navLinks.querySelectorAll("a").forEach((a) => {
    const href = (a.getAttribute("href") || "").split("#")[0];
    if (href && href === currentPage) {
      a.classList.add("active");
      a.setAttribute("aria-current", "page");
    }
  });

  const spyLinks = Array.from(navLinks.querySelectorAll('a[href^="#"]'));
  const spyTargets = spyLinks
    .map((a) => document.getElementById(a.getAttribute("href").slice(1)))
    .filter(Boolean);
  const spyOffsets = [];
  const spyIds = spyLinks.map((a) => a.getAttribute("href").slice(1));
  let spyActiveId = null;
  let navbarScrolled = false;
  let scrollQueued = false;
  function measureSpyTargets() {
    spyOffsets.length = 0;
    spyTargets.forEach((sec) => {
      const rect = sec.getBoundingClientRect();
      spyOffsets.push({ id: sec.id, top: rect.top + window.scrollY, height: rect.height });
    });
  }
  function updateScrollspy() {
    if (!spyTargets.length) return;
    if (spyOffsets.length === 0) measureSpyTargets();
    let currentId = null;
    const y = window.scrollY;
    for (const s of spyOffsets) {
      if (y >= s.top - 140 && y < s.top + s.height - 120) currentId = s.id;
    }
    if (currentId === spyActiveId) return;
    spyActiveId = currentId;
    spyLinks.forEach((a, i) => {
      const on = spyIds[i] === currentId;
      a.classList.toggle("active", on);
      if (on) a.setAttribute("aria-current", "true");
      else a.removeAttribute("aria-current");
    });
  }

  /* One layout-touching pass per frame at most: the scroll event fires far more
     often than the DOM needs to change, and toggling classes on every event is
     what forced the browser to lay the page out again mid-scroll. */
  function onScrollFrame() {
    scrollQueued = false;
    const scrolled = window.scrollY > 20;
    if (scrolled !== navbarScrolled) {
      navbarScrolled = scrolled;
      navbar.classList.toggle("scrolled", scrolled);
    }
    updateScrollspy();
  }
  window.addEventListener("scroll", () => {
    if (scrollQueued) return;
    scrollQueued = true;
    requestAnimationFrame(onScrollFrame);
  }, { passive: true });

  let spyResizeTimer = null;
  window.addEventListener("resize", () => {
    if (spyOffsets.length === 0) return;
    clearTimeout(spyResizeTimer);
    spyResizeTimer = setTimeout(() => {
      measureSpyTargets();
      spyActiveId = null;
      updateScrollspy();
    }, 150);
  }, { passive: true });

  const initScrollspy = () => {
    measureSpyTargets();
    navbarScrolled = window.scrollY > 20;
    navbar.classList.toggle("scrolled", navbarScrolled);
    updateScrollspy();
  };
  if (typeof requestIdleCallback === "function") requestIdleCallback(initScrollspy, { timeout: 1000 });
  else setTimeout(initScrollspy, 500);

  /* ---------- Contact form ---------- */
  if (contactForm) {
    contactForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const submitBtn = contactForm.querySelector('button[type="submit"]');
      const payload = {
        name: $("#cname").value.trim(),
        email: $("#cemail").value.trim(),
        message: $("#cmsg").value.trim(),
        date: new Date().toISOString(),
      };

      submitBtn.disabled = true;
      submitBtn.textContent = "Sending...";
      try {
        const res = await fetch("/api/enquiry", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }).then((r) => r.json());

        if (!res.success) throw new Error("Enquiry failed");

        contactForm.reset();
        toast("Message sent! We'll get back to you soon.");
      } catch {
        toast("Could not reach the server. Please try again.");
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = "Send Message";
      }
    });
  }

  /* ---------- Vendor application form ---------- */
  if (vendorForm) {
    vendorForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const submitBtn = vendorForm.querySelector('button[type="submit"]');
      const payload = {
        businessName: $("#vBusiness").value.trim(),
        contactName: $("#vContact").value.trim(),
        email: $("#vEmail").value.trim(),
        phone: $("#vPhone").value.trim(),
        city: $("#vCity").value.trim(),
        category: $("#vCategory").value,
        website: $("#vWeb").value.trim(),
        message: $("#vMsg").value.trim(),
        date: new Date().toISOString(),
      };

      submitBtn.disabled = true;
      submitBtn.textContent = "Submitting...";
      try {
        const res = await fetch("/api/vendor", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }).then((r) => r.json());

        if (!res.success) throw new Error("Vendor application failed");

        vendorForm.reset();
        toast("Application submitted! We'll get back to you within 2 working days.");
      } catch {
        toast("Could not reach the server. Please try again.");
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = "Submit Application";
      }
    });
  }

  /* ---------- Stats ---------- */
  const stats = $$(".stat-number");
  const animateStat = (el) => {
    const target = parseFloat(el.dataset.target);
    const decimals = parseInt(el.dataset.decimals || "0", 10);
    const suffix = el.dataset.suffix || "";
    const duration = 1400;
    const start = performance.now();
    const step = (now) => {
      const t = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      el.textContent = (target * eased).toFixed(decimals) + suffix;
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  const statObserver = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        animateStat(e.target);
        statObserver.unobserve(e.target);
      }
    });
  }, { threshold: 0.6 });
  stats.forEach((s) => statObserver.observe(s));

  /* ---------- Festival offer ---------- */
  async function loadFestival() {
    const banner = $("#festivalBanner");
    const heroMedia = $("#festivalHeroMedia");
    const heroTitle = $("#festivalHeroTitle");
    try {
      const res = await fetch("/api/festival");
      if (!res.ok) return;
      const data = await res.json();
      const f = data.festival;
      if (!f) return;
      festivalDiscount = f.active ? (f.discount || 0) : 0;
      festivalProductIds = f.active && Array.isArray(f.productIds) ? new Set(f.productIds.map(Number)) : new Set();
      if (allGrids.length) renderProducts();
      if (!banner && !heroTitle) return;
      if (!f.active) {
        if (banner) banner.remove();
        return;
      }
        if (banner) {
        const media = $("#festivalBannerMedia");
        const title = $("#festivalBannerTitle");
        const subtitle = $("#festivalBannerSubtitle");
        const discount = $("#festivalBannerDiscount");
        const code = $("#festivalBannerCode");
        if (f.image) media.innerHTML = `<img src="${f.image}"${dimAttr(f.image)} alt="${escAttr(f.title)}" loading="lazy" decoding="async">`;
        else media.innerHTML = `<span class="festival-banner-emoji">${f.emoji || "🎁"}</span>`;
        title.textContent = f.title || "Festival Offer";
        subtitle.textContent = f.subtitle || "";
        discount.textContent = f.discount || 0;
        if (code) code.textContent = f.code || "";
        rotateFestivalSubtitle(subtitle, f);
      }
      if (heroTitle) {
        heroTitle.textContent = f.title || "Festival Offer";
        const subtitle = $("#festivalHeroSubtitle");
        const discount = $("#festivalHeroDiscount");
        const note = $("#festivalHeroNote");
        const code = $("#festivalHeroCode");
        if (subtitle) subtitle.textContent = f.subtitle || "";
        if (discount) discount.textContent = f.discount || 0;
        if (code) code.textContent = f.code || "";
        if (note) note.innerHTML = `Use code <strong>${escAttr(f.code || "")}</strong> at checkout`;
        if (f.image) heroMedia.innerHTML = `<img src="${f.image}"${dimAttr(f.image)} alt="${escAttr(f.title)}" loading="lazy" decoding="async">`;
        else heroMedia.innerHTML = `<span class="festival-hero-emoji">${f.emoji || "🎁"}</span>`;
      }
    } catch {}
  }

  function rotateFestivalSubtitle(el, f) {
    if (!el) return;
    const messages = [
      f.subtitle || "Celebrate every moment with Giftora",
      "Same-day delivery across the city",
      "Beautiful gift wrapping included",
      `Use code ${f.code || "GIFTORA"} at checkout`,
    ].filter(Boolean);
    let i = 0;
    el.textContent = messages[0];
    setInterval(() => {
      i = (i + 1) % messages.length;
      el.classList.add("swap");
      setTimeout(() => {
        el.textContent = messages[i];
        el.classList.remove("swap");
      }, 400);
    }, 3800);
  }

  /* ---------- Homepage banners (managed from the admin "Banners" tab) ---------- */
  function startCountdown(el) {
    if (!el) return;
    const enabled = el.getAttribute("data-countdown-enabled");
    if (enabled !== "true") { el.style.display = "none"; return; }
    const targetStr = el.getAttribute("data-countdown-target");
    if (!targetStr) { el.style.display = "none"; return; }
    const label = el.getAttribute("data-countdown-label") || "Time left";
    const done = el.getAttribute("data-countdown-done") || "It's here! 🎉";
    const target = new Date(targetStr).getTime();
    if (isNaN(target)) { el.style.display = "none"; return; }
    const pad = (n) => String(n).padStart(2, "0");
    el.style.display = "";
    (function loop() {
      const diff = target - Date.now();
      if (diff <= 0) {
        el.innerHTML = `<span class="cd-note">${escAttr(done)}</span>`;
        return;
      }
      const d = Math.floor(diff / 86400000);
      const h = Math.floor((diff % 86400000) / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      const s = Math.floor((diff % 60000) / 1000);
      el.innerHTML = `<span class="cd-label">${escAttr(label)}</span> <span class="cd-num">${d}</span>d <span class="cd-num">${pad(h)}</span>h <span class="cd-num">${pad(m)}</span>m <span class="cd-num">${pad(s)}</span>s`;
      setTimeout(loop, diff > 86400000 ? 60000 : 1000);
    })();
  }

  let _dcheckPopup = null;
  function ensureDeliveryPopup() {
    if (_dcheckPopup) return _dcheckPopup;
    const root = document.createElement("div");
    root.className = "dcheck-popup";
    root.setAttribute("role", "dialog");
    root.setAttribute("aria-modal", "true");
    root.hidden = true;
    root.innerHTML =
      '<div class="dcheck-popup-overlay" data-dcheck-close></div>' +
      '<div class="dcheck-popup-card">' +
        '<button type="button" class="dcheck-popup-close" data-dcheck-close aria-label="Close">&#10005;</button>' +
        '<div class="dcheck-popup-icon" data-dcheck-icon></div>' +
        '<h3 class="dcheck-popup-title" data-dcheck-title></h3>' +
        '<div class="dcheck-popup-tag" data-dcheck-tag hidden></div>' +
        '<p data-dcheck-msg></p>' +
        '<div class="dcheck-popup-actions">' +
          '<button type="button" class="btn btn-primary" data-dcheck-primary>Got it</button>' +
          '<button type="button" class="btn btn-outline" data-dcheck-secondary hidden>Try another pincode</button>' +
        '</div>' +
      '</div>';
    const close = () => closeDeliveryPopup();
    root.addEventListener("click", (e) => { if (e.target.closest("[data-dcheck-close]")) close(); });
    root.querySelector("[data-dcheck-primary]").addEventListener("click", close);
    root.querySelector("[data-dcheck-secondary]").addEventListener("click", () => {
      close();
      const inp = $("#pinCheckInput");
      if (inp) { inp.focus(); inp.select(); }
    });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !root.hidden) close(); });
    document.body.appendChild(root);
    _dcheckPopup = root;
    return root;
  }
  function closeDeliveryPopup() {
    if (_dcheckPopup) _dcheckPopup.hidden = true;
  }
  function showDeliveryPopup(opts) {
    const root = ensureDeliveryPopup();
    const mode = opts.mode || "info";
    root.querySelector("[data-dcheck-icon]").className = "dcheck-popup-icon dcheck-popup-icon--" + mode;
    root.querySelector("[data-dcheck-icon]").innerHTML = '<img src="/logo.svg" width="260" height="220" alt="Giftora">';
    root.querySelector("[data-dcheck-title]").textContent =
      opts.title || (mode === "ok" ? "Great news!" : mode === "fail" ? "Not available yet" : "Hold on");
    const tag = root.querySelector("[data-dcheck-tag]");
    if (opts.tag) { tag.hidden = false; tag.textContent = opts.tag; } else { tag.hidden = true; }
    root.querySelector("[data-dcheck-msg]").textContent = opts.message || "";
    root.querySelector("[data-dcheck-secondary]").hidden = mode !== "fail";
    root.querySelector("[data-dcheck-primary]").textContent = mode === "fail" ? "Got it" : "Continue shopping";
    root.hidden = false;
  }

  function initDeliveryCheck() {
    let form = $("#deliveryCheckForm");
    if (!form) {
      const main = document.querySelector("main");
      const host = document.querySelector(".product-detail");
      if (!main && !host) return;
      const wrap = document.createElement("section");
      wrap.className = "delivery-check";
      wrap.innerHTML =
        '<div class="container delivery-check-box">' +
        '<div class="delivery-check-info">' +
        '<span class="delivery-check-icon"><img src="/logo.svg" width="260" height="220" alt="Giftora"></span>' +
        '<div><h3>Check delivery to your area</h3><p>Enter your pincode to see if we deliver there — and how fast.</p></div>' +
        "</div>" +
        '<form class="delivery-check-form" id="deliveryCheckForm" action="#"' +
        ' toolname="check_delivery_availability"' +
        ' tooldescription="Check whether Giftora delivers gifts to an Indian pincode, and the estimated delivery timeframe.">' +
        '<input type="text" id="pinCheckInput" inputmode="numeric" maxlength="6" placeholder="Enter 6-digit pincode" autocomplete="postal-code"' +
        ' toolparamdescription="6 digit Indian pincode, for example 110001">' +
        '<button type="submit" class="btn btn-primary" id="pinCheckBtn">Check</button>' +
        '<span class="delivery-check-hint">e.g. 110001</span>' +
        "</form>" +
        '<div class="delivery-check-result" id="deliveryCheckResult" hidden></div>' +
        "</div>";
      if (host) host.parentNode.insertBefore(wrap, host.nextSibling);
      else main.appendChild(wrap);
      form = $("#deliveryCheckForm");
    }

    const input = $("#pinCheckInput");
    const btn = $("#pinCheckBtn");
    const result = $("#deliveryCheckResult");
    if (!form || !input || !result) return;

    let busy = false;
    async function run() {
      if (busy) return;
      const pc = input.value.replace(/\D/g, "").trim();
      if (!/^\d{6}$/.test(pc)) {
        result.hidden = false;
        result.className = "delivery-check-result dcheck-info";
        result.textContent = "Please enter a valid 6-digit pincode.";
        return;
      }
      busy = true;
      if (btn) btn.disabled = true;
      result.hidden = false;
      result.className = "delivery-check-result dcheck-info";
      result.textContent = "Checking…";
      try {
        const resp = await fetch("/api/pincode-check?pincode=" + encodeURIComponent(pc));
        const data = await resp.json();
        result.hidden = true;
        if (data && data.success) {
          if (data.available) {
            showDeliveryPopup({
              mode: "ok",
              title: data.city ? "We deliver to " + data.city + "!" : "Great news, we deliver here!",
              tag: data.available && data.slaText ? "Delivery " + data.slaText : "Same-day delivery available",
              message: data.message || "Your gift arrives in " + (data.city || "your area") + ".",
            });
            if (data.city) localStorage.setItem("giftora_delivery_city", data.city);
          } else {
            showDeliveryPopup({
              mode: "fail",
              title: "Not there yet",
              tag: "More areas coming soon",
              message: data.message || "Sorry, we don't deliver to this pincode yet. Call or WhatsApp us.",
            });
          }
        } else {
          showDeliveryPopup({
            mode: "info",
            title: "Something went wrong",
            message: (data && data.message) || "Could not check right now. Please retry or WhatsApp us.",
          });
        }
      } catch (e) {
        result.hidden = true;
        showDeliveryPopup({
          mode: "info",
          title: "No connection",
          message: "Could not check right now. Please call or WhatsApp us to confirm delivery.",
        });
      }
      busy = false;
      if (btn) btn.disabled = false;
    }

    form.addEventListener("submit", (e) => { e.preventDefault(); run(); });
    input.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); run(); } });
  }



  async function renderHomeBanners() {
    const section = $("#festivalBannerSlider");
    if (!section) return;
    const track = section.querySelector("#bannerTrack");
    const dotsWrap = section.querySelector(".slider-dots");
    const prevBtn = section.querySelector("[data-slider-prev]");
    const nextBtn = section.querySelector("[data-slider-next]");

    if (track && track.children.length > 0) {
      section.style.display = "";
      Array.from(track.children).forEach((el) => {
        const cdEl = el.querySelector(".festival-countdown");
        if (cdEl) startCountdown(cdEl);
      });
      return;
    }

    let banners = [];
    try {
      const res = await fetch("/api/banners");
      if (res.ok) {
        const data = await res.json();
        banners = Array.isArray(data.banners) ? data.banners : [];
      }
    } catch (e) {
      banners = [];
    }

    if (!track || banners.length === 0) { section.style.display = "none"; return; }
    section.style.display = "";

    track.innerHTML = banners.map((b) => {
      const cd = b.countdown || {};
      const media = b.image
        ? `<span class="pb-media"><img src="${escAttr(b.image)}"${dimAttr(b.image)} alt="${escAttr(b.imageAlt || b.title || "")}" loading="lazy" decoding="async"></span>`
        : `<span class="pb-media"><span class="pb-emoji">${escAttr(b.emoji || "🎁")}</span></span>`;
      const codeHTML = b.code
        ? `<span class="pb-code">${escAttr(b.codeLabel || "Use code")} <strong>${escAttr(b.code)}</strong>${b.discount ? ` <em class="pb-off"><strong>${escAttr(b.discount)}</strong>% OFF</em>` : ""}</span>`
        : "";
      const cdHTML = cd.enabled
        ? `<span class="festival-countdown" data-countdown-enabled="true" data-countdown-target="${escAttr(cd.target || "")}" data-countdown-label="${escAttr(cd.label || "Time left")}" data-countdown-done="${escAttr(cd.done || "It's here! 🎉")}"></span>`
        : "";
      const linkAttr = b.link ? ` href="${escAttr(b.link)}"` : "";
      const slideClass = b.slideClass ? escAttr(b.slideClass) : "";
      const logoHTML = b.logo
        ? '<span class="pb-logo"><img src="/logo.svg" alt="Giftora" loading="lazy"></span>'
        : "";
      return `
        <div class="slide banner-slide ${slideClass}">
          <a class="premium-banner"${linkAttr}>
            <span class="orb o1"></span><span class="orb o2"></span><span class="orb o3"></span>
            <span class="pb-accent"></span>
            ${logoHTML}
            ${media}
            <span class="pb-copy">
              ${b.delivery ? `<span class="pb-delivery">${escAttr(b.delivery)}</span>` : ""}
              ${b.eyebrow ? `<span class="pb-eyebrow">${escAttr(b.eyebrow)}</span>` : ""}
              <span class="pb-title">${escAttr(b.title || "Festival Offer")}</span>
              ${b.subtitle ? `<span class="pb-sub">${escAttr(b.subtitle)}</span>` : ""}
              <span class="pb-row">
                ${codeHTML}
                ${b.endsText ? `<span class="pb-limited">${escAttr(b.endsText)}</span>` : ""}
                ${cdHTML}
              </span>
              ${b.cta ? `<span class="pb-cta">${escAttr(b.cta)}</span>` : ""}
            </span>
          </a>
        </div>`;
    }).join("");

    const slides = Array.from(track.children);
    slides.forEach((el) => {
      const cdEl = el.querySelector(".festival-countdown");
      if (cdEl) startCountdown(cdEl);
    });

    if (dotsWrap) dotsWrap.innerHTML = "";
    if (slides.length > 1) {
      let index = 0;
      const dots = slides.map((_, i) => {
        const d = document.createElement("button");
        d.className = "slider-dot" + (i === 0 ? " active" : "");
        d.setAttribute("type", "button");
        d.setAttribute("aria-label", "Go to slide " + (i + 1));
        if (dotsWrap) dotsWrap.appendChild(d);
        d.addEventListener("click", () => { go(i); restart(); });
        return d;
      });
      function go(i) {
        index = (i + slides.length) % slides.length;
        track.style.transform = "translateX(-" + index * 100 + "%)";
        dots.forEach((d, di) => d.classList.toggle("active", di === index));
      }
      function restart() {
        if (track._t) clearInterval(track._t);
        track._t = setInterval(() => go(index + 1), 5000);
      }
      if (prevBtn) prevBtn.addEventListener("click", () => { go(index - 1); restart(); });
      if (nextBtn) nextBtn.addEventListener("click", () => { go(index + 1); restart(); });
      if (dotsWrap) dotsWrap.style.display = "";
      if (prevBtn && nextBtn) { prevBtn.style.display = ""; nextBtn.style.display = ""; }
      restart();
    } else {
      if (dotsWrap) dotsWrap.style.display = "none";
      if (prevBtn && nextBtn) { prevBtn.style.display = "none"; nextBtn.style.display = "none"; }
    }
  }

  /* ---------- Mobile bottom navigation bar ---------- */
  const HOME_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>';
  const SHOP_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>';
  const CART_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>';
  function initMobileNav() {
    if (document.getElementById("mNav")) return;
    const nav = document.createElement("nav");
    nav.className = "mnav";
    nav.id = "mNav";
    nav.setAttribute("aria-label", "Quick actions");
    const inner = document.createElement("div");
    inner.className = "mnav-inner";
    inner.innerHTML =
      '<a class="mnav-item" href="/">' + HOME_ICON + "<span>Home</span></a>" +
      '<a class="mnav-item" href="/#shop">' + SHOP_ICON + "<span>Shop</span></a>" +
      '<a class="mnav-item mnav-cart" href="#" aria-label="Open cart">' + CART_ICON + '<span class="mnav-badge hidden" id="mNavBadge">0</span><span>Cart</span></a>';
    nav.appendChild(inner);
    document.body.appendChild(nav);
    nav.querySelector(".mnav-cart").addEventListener("click", (e) => {
      e.preventDefault();
      openCart();
    });
  }

  /* Critical, always-visible widgets — run first and independently guarded
     so a failure in any other init can never hide them. */
  function safeInit(fn) {
    try { fn(); } catch (e) { console.error("init error:", e); }
  }
  function idle(fn, ms) {
    if (typeof requestIdleCallback === "function") requestIdleCallback(fn, { timeout: ms });
    else setTimeout(fn, ms);
  }
  safeInit(() => idle(renderHomeBanners, 300));
  safeInit(initDeliveryCheck);
  safeInit(initMobileNav);
  safeInit(initAnnounceBar);

  safeInit(() => { updateBadge(); observeReveals(); });
  if (allGrids.length) safeInit(() => idle(() => { renderProducts(); refreshProducts(); }, 800));
  safeInit(() => idle(loadFestival, 1400));
  initWishButton();
  initWishDrawer();
  initTrackPage();
  safeInit(() => idle(renderReviewSection, 2000));
  idle(wireReviewForm, 2200);
  safeInit(() => idle(renderRecent, 2600));
  const productId = document.body && document.body.getAttribute("data-product-id");
  if (productId) trackRecent(productId);
})();
