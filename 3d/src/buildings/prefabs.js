// Pure data definitions for all 13 modular enterable buildings (Browser & Node check_3d_world safe)
export const BUILDING_PREFABS = {
  Najdi_Courtyard_House: {
    theme: 'najdi',
    hw: 4, hd: 4,
    rooms: [
      { id: 'hall', cx: 0, cz: 2, hw: 3.9, hd: 1.9, ar: 'الفناء والمجلس', en: 'Courtyard Hall' },
      { id: 'room_w', cx: -2, cz: -2, hw: 1.9, hd: 1.9, ar: 'غرفة النوم', en: 'Bedroom' },
      { id: 'room_e', cx: 2, cz: -2, hw: 1.9, hd: 1.9, ar: 'المخزن السري', en: 'Secret Storeroom' },
    ],
    walls: [
      // South facade (z = +4)
      { x: -3, z: 4, dir: 'h', len: 2, kind: 'window', room: 'hall' },
      { x: -1, z: 4, dir: 'h', len: 2, kind: 'wall' },
      { x: 1, z: 4, dir: 'h', len: 2, kind: 'door', rooms: ['ext', 'hall'] },
      { x: 3, z: 4, dir: 'h', len: 2, kind: 'window', room: 'hall' },
      // North facade (z = -4)
      { x: -2, z: -4, dir: 'h', len: 4, kind: 'wall' },
      { x: 2, z: -4, dir: 'h', len: 4, kind: 'wall' },
      // West & East facades
      { x: -4, z: 2, dir: 'v', len: 4, kind: 'wall' },
      { x: -4, z: -2, dir: 'v', len: 4, kind: 'wall' },
      { x: 4, z: 2, dir: 'v', len: 4, kind: 'wall' },
      { x: 4, z: -2, dir: 'v', len: 4, kind: 'wall' },
      // Interior divider z = 0
      { x: -3, z: 0, dir: 'h', len: 2, kind: 'wall' },
      { x: -1, z: 0, dir: 'h', len: 2, kind: 'door', rooms: ['hall', 'room_w'], lock: 'crowbar' },
      { x: 1, z: 0, dir: 'h', len: 2, kind: 'cracked', rooms: ['hall', 'room_e'] },
      { x: 3, z: 0, dir: 'h', len: 2, kind: 'wall' },
      // Divider between west & east rooms (x = 0, z < 0)
      { x: 0, z: -2, dir: 'v', len: 4, kind: 'wall' },
    ],
    furniture: [
      { prop: 'Prop_Sofa_Old', lx: -2.2, lz: 1.5, yaw: 1.57 },
      { prop: 'Prop_Table_Wood', lx: -1.4, lz: 2.3, yaw: 0 },
      { prop: 'Prop_Cabinet_Metal', lx: 3.1, lz: 1.0, yaw: -1.57, loot: 'cabinet' },
      { prop: 'Prop_Mattress_Old', lx: -2.9, lz: -2.7, yaw: 0 },
      { prop: 'Prop_Wardrobe_Wood', lx: -1.0, lz: -3.2, yaw: 0, loot: 'bag' },
      { prop: 'Prop_Safe', lx: 2.8, lz: -2.9, yaw: 0, loot: 'safe' },
      { prop: 'Prop_Crate_Supply', lx: 1.3, lz: -2.8, yaw: 0.2, loot: 'supply' },
    ],
    zombies: [
      { type: 'walker', lx: -1.5, lz: 2.0, roomId: 'hall' },
      { type: 'runner', lx: -2.0, lz: -1.8, roomId: 'room_w' },
    ],
  },

  Najdi_Elder_House: {
    theme: 'najdi',
    hw: 4, hd: 3,
    rooms: [
      { id: 'main', cx: -1.5, cz: 0, hw: 2.4, hd: 2.9, ar: 'الصالة النجدية', en: 'Main Room' },
      { id: 'kitchen', cx: 2.5, cz: 0, hw: 1.4, hd: 2.9, ar: 'المطبخ', en: 'Kitchen' },
    ],
    walls: [
      { x: -3, z: 3, dir: 'h', len: 2, kind: 'window', room: 'main' },
      { x: -1, z: 3, dir: 'h', len: 2, kind: 'door', rooms: ['ext', 'main'] },
      { x: 1, z: 3, dir: 'h', len: 2, kind: 'wall' },
      { x: 3, z: 3, dir: 'h', len: 2, kind: 'window', room: 'kitchen' },
      { x: -2, z: -3, dir: 'h', len: 4, kind: 'wall' },
      { x: 2, z: -3, dir: 'h', len: 4, kind: 'wall' },
      { x: -4, z: -1, dir: 'v', len: 4, kind: 'wall' },
      { x: -4, z: 2, dir: 'v', len: 2, kind: 'wall' },
      { x: 4, z: -1, dir: 'v', len: 4, kind: 'wall' },
      { x: 4, z: 2, dir: 'v', len: 2, kind: 'wall' },
      // Partition x = 1
      { x: 1, z: -2, dir: 'v', len: 2, kind: 'wall' },
      { x: 1, z: 0, dir: 'v', len: 2, kind: 'door', rooms: ['main', 'kitchen'] },
      { x: 1, z: 2, dir: 'v', len: 2, kind: 'wall' },
    ],
    furniture: [
      { prop: 'Prop_Sofa_Old', lx: -2.7, lz: -1.6, yaw: 0 },
      { prop: 'Prop_Dresser', lx: -0.2, lz: -2.2, yaw: 0, loot: 'cabinet' },
      { prop: 'Prop_Fridge_Old', lx: 3.0, lz: -2.1, yaw: 0, loot: 'fridge' },
      { prop: 'Prop_Crate_Wood_A', lx: 2.8, lz: 1.5, yaw: 0.4, loot: 'crate' },
    ],
    zombies: [
      { type: 'walker', lx: 2.3, lz: -0.5, roomId: 'kitchen' },
    ],
  },

  Suburban_House: {
    theme: 'concrete',
    hw: 4, hd: 3,
    rooms: [
      { id: 'living', cx: -1, cz: 0, hw: 2.9, hd: 2.9, ar: 'غرفة المعيشة', en: 'Living Room' },
      { id: 'bath', cx: 3, cz: 0, hw: 0.95, hd: 2.9, ar: 'الغرفة الطبية', en: 'Washroom' },
    ],
    walls: [
      { x: -3, z: 3, dir: 'h', len: 2, kind: 'door', rooms: ['ext', 'living'] },
      { x: -1, z: 3, dir: 'h', len: 2, kind: 'window', room: 'living' },
      { x: 1, z: 3, dir: 'h', len: 2, kind: 'wall' },
      { x: 3, z: 3, dir: 'h', len: 2, kind: 'wall' },
      { x: -2, z: -3, dir: 'h', len: 4, kind: 'wall' },
      { x: 2, z: -3, dir: 'h', len: 4, kind: 'wall' },
      { x: -4, z: -1, dir: 'v', len: 4, kind: 'wall' },
      { x: -4, z: 2, dir: 'v', len: 2, kind: 'wall' },
      { x: 4, z: -1, dir: 'v', len: 4, kind: 'wall' },
      { x: 4, z: 2, dir: 'v', len: 2, kind: 'wall' },
      // Partition x = 2
      { x: 2, z: -2, dir: 'v', len: 2, kind: 'wall' },
      { x: 2, z: 0, dir: 'v', len: 2, kind: 'door', rooms: ['living', 'bath'], lock: 'crowbar' },
      { x: 2, z: 2, dir: 'v', len: 2, kind: 'wall' },
    ],
    furniture: [
      { prop: 'Prop_TV_Old', lx: -3.2, lz: -2.1, yaw: 0.4 },
      { prop: 'Prop_Fridge_Old', lx: 0.6, lz: -2.2, yaw: 0, loot: 'fridge' },
      { prop: 'Prop_Cabinet_Metal', lx: -0.6, lz: -2.2, yaw: 0, loot: 'cabinet' },
      { prop: 'Prop_Medical_Cabinet', lx: 3.2, lz: -1.9, yaw: 0, loot: 'medcab' },
    ],
    zombies: [
      { type: 'walker', lx: -1.0, lz: 0.0, roomId: 'living' },
      { type: 'walker', lx: 3.0, lz: 0.8, roomId: 'bath' },
    ],
  },

  Minimart_Shop: {
    theme: 'shop',
    hw: 5, hd: 4,
    rooms: [
      { id: 'aisles', cx: -1, cz: 0, hw: 3.9, hd: 3.9, ar: 'صالة البقالة', en: 'Shop Floor' },
      { id: 'stock', cx: 4, cz: 0, hw: 0.95, hd: 3.9, ar: 'مستودع البضائع', en: 'Stockroom' },
    ],
    walls: [
      { x: -4, z: 4, dir: 'h', len: 2, kind: 'window', room: 'aisles' },
      { x: -2, z: 4, dir: 'h', len: 2, kind: 'door', rooms: ['ext', 'aisles'] },
      { x: 0, z: 4, dir: 'h', len: 2, kind: 'window', room: 'aisles' },
      { x: 2, z: 4, dir: 'h', len: 2, kind: 'wall' },
      { x: 4, z: 4, dir: 'h', len: 2, kind: 'wall' },
      { x: -3, z: -4, dir: 'h', len: 4, kind: 'wall' },
      { x: 1, z: -4, dir: 'h', len: 4, kind: 'wall' },
      { x: 4, z: -4, dir: 'h', len: 2, kind: 'wall' },
      { x: -5, z: -2, dir: 'v', len: 4, kind: 'wall' },
      { x: -5, z: 2, dir: 'v', len: 4, kind: 'wall' },
      { x: 5, z: -2, dir: 'v', len: 4, kind: 'wall' },
      { x: 5, z: 2, dir: 'v', len: 4, kind: 'wall' },
      // Partition x = 3
      { x: 3, z: -3, dir: 'v', len: 2, kind: 'wall' },
      { x: 3, z: -1, dir: 'v', len: 2, kind: 'door', rooms: ['aisles', 'stock'], lock: 'crowbar' },
      { x: 3, z: 2, dir: 'v', len: 4, kind: 'wall' },
    ],
    furniture: [
      { prop: 'Prop_Fridge_Old', lx: -4.1, lz: -2.8, yaw: 1.57, loot: 'fridge' },
      { prop: 'Prop_Cooler_Box', lx: -1.5, lz: -2.2, yaw: 0, loot: 'fridge' },
      { prop: 'Prop_Cardboard_Boxes', lx: 0.8, lz: 0.2, yaw: 0.3, loot: 'crate' },
      { prop: 'Prop_Crate_Supply', lx: 4.0, lz: -2.6, yaw: 0, loot: 'supply' },
      { prop: 'Prop_Safe', lx: 4.0, lz: 2.6, yaw: -1.57, loot: 'safe' },
    ],
    zombies: [
      { type: 'walker', lx: -2.5, lz: -1.0, roomId: 'aisles' },
      { type: 'runner', lx: 1.0, lz: -2.2, roomId: 'aisles' },
      { type: 'walker', lx: 4.0, lz: 0.5, roomId: 'stock' },
    ],
  },

  Clinic_Dispensary: {
    theme: 'shop',
    hw: 4, hd: 3,
    rooms: [
      { id: 'reception', cx: -2, cz: 0, hw: 1.9, hd: 2.9, ar: 'الاستقبال', en: 'Reception' },
      { id: 'pharmacy', cx: 2, cz: 0, hw: 1.9, hd: 2.9, ar: 'الصيدلية المغلقة', en: 'Pharmacy' },
    ],
    walls: [
      { x: -3, z: 3, dir: 'h', len: 2, kind: 'door', rooms: ['ext', 'reception'] },
      { x: -1, z: 3, dir: 'h', len: 2, kind: 'window', room: 'reception' },
      { x: 1, z: 3, dir: 'h', len: 2, kind: 'wall' },
      { x: 3, z: 3, dir: 'h', len: 2, kind: 'wall' },
      { x: -2, z: -3, dir: 'h', len: 4, kind: 'wall' },
      { x: 2, z: -3, dir: 'h', len: 4, kind: 'wall' },
      { x: -4, z: -1, dir: 'v', len: 4, kind: 'wall' },
      { x: -4, z: 2, dir: 'v', len: 2, kind: 'wall' },
      { x: 4, z: -1, dir: 'v', len: 4, kind: 'wall' },
      { x: 4, z: 2, dir: 'v', len: 2, kind: 'wall' },
      // Partition x = 0
      { x: 0, z: -2, dir: 'v', len: 2, kind: 'wall' },
      { x: 0, z: 0, dir: 'v', len: 2, kind: 'door', rooms: ['reception', 'pharmacy'], lock: 'crowbar' },
      { x: 0, z: 2, dir: 'v', len: 2, kind: 'wall' },
    ],
    furniture: [
      { prop: 'Prop_Chair_Wood', lx: -3.2, lz: -1.8, yaw: 0.4 },
      { prop: 'Prop_First_Aid_Box', lx: -1.2, lz: -2.2, yaw: 0, loot: 'medcab' },
      { prop: 'Prop_Medical_Cabinet', lx: 3.1, lz: -2.0, yaw: -1.57, loot: 'medcab' },
      { prop: 'Prop_Cabinet_Metal', lx: 3.1, lz: 1.8, yaw: -1.57, loot: 'supply' },
    ],
    zombies: [
      { type: 'screamer', lx: 2.2, lz: 0.2, roomId: 'pharmacy' },
    ],
  },

  Shepherd_Mud_Hut: {
    theme: 'najdi',
    hw: 3, hd: 3,
    rooms: [
      { id: 'hut', cx: 0, cz: 0, hw: 2.9, hd: 2.9, ar: 'كوخ الواحة', en: 'Oasis Hut' },
    ],
    walls: [
      { x: -2, z: 3, dir: 'h', len: 2, kind: 'wall' },
      { x: 0, z: 3, dir: 'h', len: 2, kind: 'door', rooms: ['ext', 'hut'] },
      { x: 2, z: 3, dir: 'h', len: 2, kind: 'window', room: 'hut' },
      { x: -1, z: -3, dir: 'h', len: 4, kind: 'wall' },
      { x: 2, z: -3, dir: 'h', len: 2, kind: 'wall' },
      { x: -3, z: -1, dir: 'v', len: 4, kind: 'wall' },
      { x: -3, z: 2, dir: 'v', len: 2, kind: 'wall' },
      { x: 3, z: -1, dir: 'v', len: 4, kind: 'wall' },
      { x: 3, z: 2, dir: 'v', len: 2, kind: 'wall' },
    ],
    furniture: [
      { prop: 'Prop_Bedroll', lx: -1.8, lz: -1.8, yaw: 0.2 },
      { prop: 'Prop_Sack_Grain', lx: 1.9, lz: -1.9, yaw: 0, loot: 'bag' },
      { prop: 'Prop_Crate_Wood_B', lx: 1.8, lz: 1.2, yaw: -0.3, loot: 'crate' },
    ],
    zombies: [],
  },

  Gas_Station_Office: {
    theme: 'shop',
    hw: 4, hd: 3,
    rooms: [
      { id: 'counter', cx: -1, cz: 0, hw: 2.9, hd: 2.9, ar: 'مكتب المحطة', en: 'Station Store' },
      { id: 'manager', cx: 3, cz: 0, hw: 0.95, hd: 2.9, ar: 'غرفة المدير', en: 'Manager Safe' },
    ],
    walls: [
      { x: -3, z: 3, dir: 'h', len: 2, kind: 'window', room: 'counter' },
      { x: -1, z: 3, dir: 'h', len: 2, kind: 'door', rooms: ['ext', 'counter'] },
      { x: 1, z: 3, dir: 'h', len: 2, kind: 'window', room: 'counter' },
      { x: 3, z: 3, dir: 'h', len: 2, kind: 'wall' },
      { x: -2, z: -3, dir: 'h', len: 4, kind: 'wall' },
      { x: 2, z: -3, dir: 'h', len: 4, kind: 'wall' },
      { x: -4, z: -1, dir: 'v', len: 4, kind: 'wall' },
      { x: -4, z: 2, dir: 'v', len: 2, kind: 'wall' },
      { x: 4, z: -1, dir: 'v', len: 4, kind: 'wall' },
      { x: 4, z: 2, dir: 'v', len: 2, kind: 'wall' },
      { x: 2, z: -2, dir: 'v', len: 2, kind: 'wall' },
      { x: 2, z: 0, dir: 'v', len: 2, kind: 'door', rooms: ['counter', 'manager'], lock: 'crowbar' },
      { x: 2, z: 2, dir: 'v', len: 2, kind: 'wall' },
    ],
    furniture: [
      { prop: 'Prop_Fridge_Old', lx: -3.1, lz: -2.0, yaw: 0, loot: 'fridge' },
      { prop: 'Prop_Gas_Can', lx: 1.0, lz: -2.1, yaw: 0, loot: 'supply' },
      { prop: 'Prop_Safe', lx: 3.1, lz: -2.0, yaw: 0, loot: 'safe' },
    ],
    zombies: [
      { type: 'runner', lx: -1.5, lz: -0.8, roomId: 'counter' },
      { type: 'worker', lx: 3.0, lz: 1.2, roomId: 'manager' },
    ],
  },

  Mechanic_Garage: {
    theme: 'iron',
    hw: 5, hd: 4,
    rooms: [
      { id: 'bay', cx: -1, cz: 0, hw: 3.9, hd: 3.9, ar: 'ساحة الصيانة', en: 'Repair Bay' },
      { id: 'toolroom', cx: 4, cz: 0, hw: 0.95, hd: 3.9, ar: 'غرفة القطع', en: 'Parts Room' },
    ],
    walls: [
      { x: -4, z: 4, dir: 'h', len: 2, kind: 'wall' },
      { x: -2, z: 4, dir: 'h', len: 2, kind: 'door', rooms: ['ext', 'bay'] },
      { x: 0, z: 4, dir: 'h', len: 2, kind: 'door', rooms: ['ext', 'bay'] },
      { x: 2, z: 4, dir: 'h', len: 2, kind: 'window', room: 'bay' },
      { x: 4, z: 4, dir: 'h', len: 2, kind: 'wall' },
      { x: -3, z: -4, dir: 'h', len: 4, kind: 'wall' },
      { x: 1, z: -4, dir: 'h', len: 4, kind: 'wall' },
      { x: 4, z: -4, dir: 'h', len: 2, kind: 'wall' },
      { x: -5, z: -2, dir: 'v', len: 4, kind: 'wall' },
      { x: -5, z: 2, dir: 'v', len: 4, kind: 'wall' },
      { x: 5, z: -2, dir: 'v', len: 4, kind: 'wall' },
      { x: 5, z: 2, dir: 'v', len: 4, kind: 'wall' },
      { x: 3, z: -3, dir: 'v', len: 2, kind: 'wall' },
      { x: 3, z: -1, dir: 'v', len: 2, kind: 'door', rooms: ['bay', 'toolroom'], lock: 'crowbar' },
      { x: 3, z: 2, dir: 'v', len: 4, kind: 'wall' },
    ],
    furniture: [
      { prop: 'Prop_Toolbox_Red', lx: -3.6, lz: -2.8, yaw: 0, loot: 'supply' },
      { prop: 'Prop_Tire_Stack', lx: -3.7, lz: 1.5, yaw: 0 },
      { prop: 'Prop_Barrel_Rust', lx: 1.2, lz: -2.8, yaw: 0, loot: 'crate' },
      { prop: 'Prop_Locker', lx: 4.1, lz: -2.5, yaw: -1.57, loot: 'safe' },
      { prop: 'Prop_Crate_Military', lx: 4.1, lz: 2.2, yaw: 0, loot: 'supply' },
    ],
    zombies: [
      { type: 'bloater', lx: -2.0, lz: -1.5, roomId: 'bay' },
      { type: 'worker', lx: 1.0, lz: 0.8, roomId: 'bay' },
    ],
  },

  Hunter_Wood_Cabin: {
    theme: 'wood',
    hw: 4, hd: 3,
    rooms: [
      { id: 'cabin', cx: -1, cz: 0, hw: 2.9, hd: 2.9, ar: 'صالة الصياد', en: 'Hunter Hall' },
      { id: 'trophy', cx: 3, cz: 0, hw: 0.95, hd: 2.9, ar: 'مخزن الصيد', en: 'Hunting Cache' },
    ],
    walls: [
      { x: -3, z: 3, dir: 'h', len: 2, kind: 'window', room: 'cabin' },
      { x: -1, z: 3, dir: 'h', len: 2, kind: 'door', rooms: ['ext', 'cabin'] },
      { x: 1, z: 3, dir: 'h', len: 2, kind: 'wall' },
      { x: 3, z: 3, dir: 'h', len: 2, kind: 'wall' },
      { x: -2, z: -3, dir: 'h', len: 4, kind: 'wall' },
      { x: 2, z: -3, dir: 'h', len: 4, kind: 'wall' },
      { x: -4, z: -1, dir: 'v', len: 4, kind: 'wall' },
      { x: -4, z: 2, dir: 'v', len: 2, kind: 'wall' },
      { x: 4, z: -1, dir: 'v', len: 4, kind: 'wall' },
      { x: 4, z: 2, dir: 'v', len: 2, kind: 'wall' },
      { x: 2, z: -2, dir: 'v', len: 2, kind: 'wall' },
      { x: 2, z: 0, dir: 'v', len: 2, kind: 'door', rooms: ['cabin', 'trophy'], lock: 'crowbar' },
      { x: 2, z: 2, dir: 'v', len: 2, kind: 'wall' },
    ],
    furniture: [
      { prop: 'Prop_Bed_Makeshift', lx: -2.8, lz: -1.8, yaw: 0 },
      { prop: 'Prop_Table_Wood', lx: -0.5, lz: 0.2, yaw: 0 },
      { prop: 'Prop_Chest', lx: 3.1, lz: -1.8, yaw: 0, loot: 'supply' },
      { prop: 'Prop_Wardrobe_Wood', lx: 3.1, lz: 1.8, yaw: -1.57, loot: 'remains' },
    ],
    zombies: [
      { type: 'walker', lx: -0.8, lz: -1.2, roomId: 'cabin' },
    ],
  },

  Lumber_Mill_Shed: {
    theme: 'wood',
    hw: 4, hd: 3,
    rooms: [
      { id: 'sawfloor', cx: 0, cz: 0, hw: 3.9, hd: 2.9, ar: 'سقيفة المنشار', en: 'Sawmill Floor' },
    ],
    walls: [
      { x: -3, z: 3, dir: 'h', len: 2, kind: 'door', rooms: ['ext', 'sawfloor'] },
      { x: -1, z: 3, dir: 'h', len: 2, kind: 'window', room: 'sawfloor' },
      { x: 1, z: 3, dir: 'h', len: 2, kind: 'window', room: 'sawfloor' },
      { x: 3, z: 3, dir: 'h', len: 2, kind: 'wall' },
      { x: -2, z: -3, dir: 'h', len: 4, kind: 'wall' },
      { x: 2, z: -3, dir: 'h', len: 4, kind: 'wall' },
      { x: -4, z: -1, dir: 'v', len: 4, kind: 'wall' },
      { x: -4, z: 2, dir: 'v', len: 2, kind: 'wall' },
      { x: 4, z: -1, dir: 'v', len: 4, kind: 'wall' },
      { x: 4, z: 2, dir: 'v', len: 2, kind: 'wall' },
    ],
    furniture: [
      { prop: 'Prop_Planks_Pile', lx: -2.4, lz: -1.6, yaw: 0 },
      { prop: 'Prop_Crate_Wood_C', lx: 2.6, lz: -1.9, yaw: 0, loot: 'crate' },
      { prop: 'Prop_Toolbox_Red', lx: 2.8, lz: 1.5, yaw: 0, loot: 'supply' },
    ],
    zombies: [
      { type: 'worker', lx: 0.4, lz: -0.5, roomId: 'sawfloor' },
    ],
  },

  Quarry_Foreman_Office: {
    theme: 'concrete',
    hw: 4, hd: 3,
    rooms: [
      { id: 'office', cx: 0, cz: 0, hw: 3.9, hd: 2.9, ar: 'مكتب المحجر', en: 'Quarry Office' },
    ],
    walls: [
      { x: -3, z: 3, dir: 'h', len: 2, kind: 'door', rooms: ['ext', 'office'] },
      { x: -1, z: 3, dir: 'h', len: 2, kind: 'window', room: 'office' },
      { x: 1, z: 3, dir: 'h', len: 2, kind: 'window', room: 'office' },
      { x: 3, z: 3, dir: 'h', len: 2, kind: 'wall' },
      { x: -2, z: -3, dir: 'h', len: 4, kind: 'wall' },
      { x: 2, z: -3, dir: 'h', len: 4, kind: 'wall' },
      { x: -4, z: -1, dir: 'v', len: 4, kind: 'wall' },
      { x: -4, z: 2, dir: 'v', len: 2, kind: 'wall' },
      { x: 4, z: -1, dir: 'v', len: 4, kind: 'wall' },
      { x: 4, z: 2, dir: 'v', len: 2, kind: 'wall' },
    ],
    furniture: [
      { prop: 'Prop_Locker', lx: -2.8, lz: -2.0, yaw: 0, loot: 'supply' },
      { prop: 'Prop_Safe', lx: 2.9, lz: -2.1, yaw: 0, loot: 'safe' },
      { prop: 'Prop_Table_Wood', lx: 0.2, lz: -1.8, yaw: 0 },
    ],
    zombies: [
      { type: 'worker', lx: 1.0, lz: 0.5, roomId: 'office' },
    ],
  },

  Mine_Tunnel_Vault: {
    theme: 'bunker',
    hw: 4, hd: 4,
    rooms: [
      { id: 'shaft', cx: -2, cz: 0, hw: 1.9, hd: 3.9, ar: 'نفق التعدين', en: 'Mine Chamber' },
      { id: 'orevault', cx: 2, cz: 0, hw: 1.9, hd: 3.9, ar: 'خزنة المتفجرات', en: 'Blasting Vault', poison: true },
    ],
    walls: [
      { x: -3, z: 4, dir: 'h', len: 2, kind: 'door', rooms: ['ext', 'shaft'] },
      { x: -1, z: 4, dir: 'h', len: 2, kind: 'wall' },
      { x: 1, z: 4, dir: 'h', len: 2, kind: 'wall' },
      { x: 3, z: 4, dir: 'h', len: 2, kind: 'wall' },
      { x: -2, z: -4, dir: 'h', len: 4, kind: 'wall' },
      { x: 2, z: -4, dir: 'h', len: 4, kind: 'wall' },
      { x: -4, z: -2, dir: 'v', len: 4, kind: 'wall' },
      { x: -4, z: 2, dir: 'v', len: 4, kind: 'wall' },
      { x: 4, z: -2, dir: 'v', len: 4, kind: 'wall' },
      { x: 4, z: 2, dir: 'v', len: 4, kind: 'wall' },
      { x: 0, z: -3, dir: 'v', len: 2, kind: 'wall' },
      { x: 0, z: -1, dir: 'v', len: 2, kind: 'cracked', rooms: ['shaft', 'orevault'] },
      { x: 0, z: 2, dir: 'v', len: 4, kind: 'wall' },
    ],
    furniture: [
      { prop: 'Prop_Crate_Wood_C', lx: -2.8, lz: -2.6, yaw: 0, loot: 'supply' },
      { prop: 'Prop_Safe', lx: 2.8, lz: -2.8, yaw: 0, loot: 'safe' },
      { prop: 'Prop_Crate_Military', lx: 2.8, lz: 2.2, yaw: 0, loot: 'police' },
    ],
    zombies: [
      { type: 'bloater', lx: 2.0, lz: 0.0, roomId: 'orevault' },
    ],
  },

  Military_Bunker_Wing: {
    theme: 'bunker',
    hw: 6, hd: 5,
    rooms: [
      { id: 'foyer', cx: -3, cz: 2.5, hw: 2.9, hd: 2.4, ar: 'نقطة التفتيش', en: 'Checkpoint' },
      { id: 'barracks', cx: 3, cz: 2.5, hw: 2.9, hd: 2.4, ar: 'ثكنة الجنود', en: 'Barracks' },
      { id: 'armory', cx: 0, cz: -2.5, hw: 5.9, hd: 2.4, ar: 'الترسانة المحصنة', en: 'Armory & Lab', poison: true },
    ],
    walls: [
      // South entry z = +5
      { x: -5, z: 5, dir: 'h', len: 2, kind: 'wall' },
      { x: -3, z: 5, dir: 'h', len: 2, kind: 'door', rooms: ['ext', 'foyer'] },
      { x: -1, z: 5, dir: 'h', len: 2, kind: 'wall' },
      { x: 2, z: 5, dir: 'h', len: 4, kind: 'wall' },
      { x: 5, z: 5, dir: 'h', len: 2, kind: 'wall' },
      // North z = -5
      { x: -4, z: -5, dir: 'h', len: 4, kind: 'wall' },
      { x: 0, z: -5, dir: 'h', len: 4, kind: 'wall' },
      { x: 4, z: -5, dir: 'h', len: 4, kind: 'wall' },
      // West x = -6 & East x = +6
      { x: -6, z: -3, dir: 'v', len: 4, kind: 'wall' },
      { x: -6, z: 1, dir: 'v', len: 4, kind: 'wall' },
      { x: -6, z: 4, dir: 'v', len: 2, kind: 'wall' },
      { x: 6, z: -3, dir: 'v', len: 4, kind: 'wall' },
      { x: 6, z: 1, dir: 'v', len: 4, kind: 'wall' },
      { x: 6, z: 4, dir: 'v', len: 2, kind: 'wall' },
      // Divider between foyer & barracks x = 0, z > 0
      { x: 0, z: 1, dir: 'v', len: 2, kind: 'wall' },
      { x: 0, z: 3, dir: 'v', len: 2, kind: 'door', rooms: ['foyer', 'barracks'] },
      { x: 0, z: 4.5, dir: 'v', len: 1, kind: 'wall' },
      // Divider z = 0 into armory
      { x: -4, z: 0, dir: 'h', len: 4, kind: 'wall' },
      { x: -1, z: 0, dir: 'h', len: 2, kind: 'door', rooms: ['foyer', 'armory'], lock: 'bunker_card' },
      { x: 2, z: 0, dir: 'h', len: 4, kind: 'wall' },
      { x: 5, z: 0, dir: 'h', len: 2, kind: 'wall' },
    ],
    furniture: [
      { prop: 'Prop_Medical_Cabinet', lx: -4.9, lz: 1.3, yaw: 1.57, loot: 'medcab' },
      { prop: 'Prop_Locker', lx: 4.8, lz: 3.8, yaw: -1.57, loot: 'supply' },
      { prop: 'Prop_Bed_Makeshift', lx: 2.8, lz: 1.5, yaw: 0 },
      { prop: 'Prop_Crate_Military', lx: -4.4, lz: -3.6, yaw: 0, loot: 'police' },
      { prop: 'Prop_Ammo_Box', lx: 0.0, lz: -3.8, yaw: 0, loot: 'police' },
      { prop: 'Prop_Safe', lx: 4.5, lz: -3.6, yaw: -1.57, loot: 'safe' },
    ],
    zombies: [
      { type: 'soldier', lx: -2.2, lz: 2.0, roomId: 'foyer' },
      { type: 'soldier', lx: 3.2, lz: 2.5, roomId: 'barracks' },
      { type: 'screamer', lx: -3.0, lz: -2.5, roomId: 'armory' },
      { type: 'soldier', lx: 2.6, lz: -2.5, roomId: 'armory' },
    ],
  },
};
