import { PrismaClient, type Gender, type MaintenanceStatus, type RoomStatus } from "../src/generated/prisma";
import { hashSync } from "bcryptjs";
import { bangkokMonthRange } from "../src/lib/kpi";

const prisma = new PrismaClient();

const DORM_ID = "d_1";
const USER_ID = "user_owner";
const VACANT_ROOMS = new Set(["103", "112", "210", "308", "401", "412"]);

function baht(amount: number): number {
  return amount * 100;
}

function minutesAgo(now: Date, minutes: number): Date {
  return new Date(now.getTime() - minutes * 60_000);
}

function hoursAgo(now: Date, hours: number): Date {
  return minutesAgo(now, hours * 60);
}

function roomId(number: string): string {
  return `r_${number}`;
}

type TenantSeed = {
  id: string;
  title: string;
  firstName: string;
  lastName: string;
  gender: Gender;
  roomNumber: string;
  rent: number;
  endDate: Date;
};

const featuredLeases: Record<
  string,
  { endDate: Date; rent: number }
> = {
  "101": { rent: 3500, endDate: new Date("2026-01-31T00:00:00+07:00") },
  "102": { rent: 3500, endDate: new Date("2026-02-15T00:00:00+07:00") },
  "104": { rent: 3800, endDate: new Date("2025-12-20T00:00:00+07:00") },
  "105": { rent: 3800, endDate: new Date("2026-01-10T00:00:00+07:00") },
  "108": { rent: 3500, endDate: new Date("2026-03-31T00:00:00+07:00") },
};

const namedTenants: Omit<TenantSeed, "roomNumber" | "rent" | "endDate">[] = [
  { id: "t_waraporn", title: "น.ส.", firstName: "วราภรณ์", lastName: "ใจดี", gender: "FEMALE" },
  { id: "t_sakchai", title: "นาย", firstName: "ศักดิ์ชัย", lastName: "แสนสุข", gender: "MALE" },
  { id: "t_thanaporn", title: "น.ส.", firstName: "ธนพร", lastName: "พรมมา", gender: "FEMALE" },
  { id: "t_kittipong", title: "นาย", firstName: "กิตติพงษ์", lastName: "รัตนวงศ์", gender: "MALE" },
  { id: "t_surachet", title: "นาย", firstName: "สุรเชษฐ์", lastName: "จันทร์ดี", gender: "MALE" },
];

const extraFemale: Omit<TenantSeed, "roomNumber" | "rent" | "endDate">[] = [
  { id: "t_f01", title: "น.ส.", firstName: "สุนิสา", lastName: "แก้วกูล", gender: "FEMALE" },
  { id: "t_f02", title: "น.ส.", firstName: "กมลชนก", lastName: "ศรีทอง", gender: "FEMALE" },
  { id: "t_f03", title: "นาง", firstName: "อรุณี", lastName: "บุญมี", gender: "FEMALE" },
  { id: "t_f04", title: "น.ส.", firstName: "พัชรินทร์", lastName: "วงศ์สุวรรณ", gender: "FEMALE" },
  { id: "t_f05", title: "น.ส.", firstName: "ศิริพร", lastName: "จันทร์เพ็ญ", gender: "FEMALE" },
  { id: "t_f06", title: "น.ส.", firstName: "นภา", lastName: "สุขสันต์", gender: "FEMALE" },
  { id: "t_f07", title: "น.ส.", firstName: "จิตรา", lastName: "มาลัย", gender: "FEMALE" },
  { id: "t_f08", title: "นาง", firstName: "มณีรัตน์", lastName: "ทองแท้", gender: "FEMALE" },
  { id: "t_f09", title: "น.ส.", firstName: "เบญจวรรณ", lastName: "อินทร์แก้ว", gender: "FEMALE" },
  { id: "t_f10", title: "น.ส.", firstName: "รัตนา", lastName: "พงษ์เพชร", gender: "FEMALE" },
  { id: "t_f11", title: "น.ส.", firstName: "อลิษา", lastName: "เจริญสุข", gender: "FEMALE" },
  { id: "t_f12", title: "น.ส.", firstName: "ปิยะดา", lastName: "แสงดาว", gender: "FEMALE" },
  { id: "t_f13", title: "น.ส.", firstName: "ชนิภา", lastName: "กิตติชัย", gender: "FEMALE" },
  { id: "t_f14", title: "นาง", firstName: "วรรณา", lastName: "ศิริกุล", gender: "FEMALE" },
  { id: "t_f15", title: "น.ส.", firstName: "ศศิธร", lastName: "บุญเลิศ", gender: "FEMALE" },
  { id: "t_f16", title: "น.ส.", firstName: "กานต์มณี", lastName: "รัตนชัย", gender: "FEMALE" },
  { id: "t_f17", title: "น.ส.", firstName: "นันทนา", lastName: "อรุณรุ่ง", gender: "FEMALE" },
  { id: "t_f18", title: "นาง", firstName: "ดวงใจ", lastName: "สมบูรณ์", gender: "FEMALE" },
  { id: "t_f19", title: "น.ส.", firstName: "สุภาพร", lastName: "ชัยมงคล", gender: "FEMALE" },
  { id: "t_f20", title: "น.ส.", firstName: "อังคณา", lastName: "พูนสุข", gender: "FEMALE" },
  { id: "t_f21", title: "น.ส.", firstName: "ปรียา", lastName: "ตั้งตรง", gender: "FEMALE" },
  { id: "t_f22", title: "น.ส.", firstName: "ชุติมา", lastName: "เรืองรอง", gender: "FEMALE" },
];

const extraMale: Omit<TenantSeed, "roomNumber" | "rent" | "endDate">[] = [
  { id: "t_m01", title: "นาย", firstName: "อนุชา", lastName: "ศรีสุข", gender: "MALE" },
  { id: "t_m02", title: "นาย", firstName: "ธนกฤต", lastName: "วิเชียร", gender: "MALE" },
  { id: "t_m03", title: "นาย", firstName: "วรวุฒิ", lastName: "แก้วมณี", gender: "MALE" },
  { id: "t_m04", title: "นาย", firstName: "พิชัย", lastName: "ทองดี", gender: "MALE" },
  { id: "t_m05", title: "นาย", firstName: "ณัฐพล", lastName: "จันทร์สว่าง", gender: "MALE" },
  { id: "t_m06", title: "นาย", firstName: "ชัยวัฒน์", lastName: "บุญชู", gender: "MALE" },
  { id: "t_m07", title: "นาย", firstName: "ธีรภัทร", lastName: "แสงทอง", gender: "MALE" },
  { id: "t_m08", title: "นาย", firstName: "ภาคิน", lastName: "เจริญผล", gender: "MALE" },
  { id: "t_m09", title: "นาย", firstName: "ศุภชัย", lastName: "อินทร์แปลง", gender: "MALE" },
  { id: "t_m10", title: "นาย", firstName: "อภิชาติ", lastName: "พงศ์ไทย", gender: "MALE" },
  { id: "t_m11", title: "นาย", firstName: "ปรีชา", lastName: "มั่งมี", gender: "MALE" },
  { id: "t_m12", title: "นาย", firstName: "มานะ", lastName: "ตั้งใจ", gender: "MALE" },
  { id: "t_m13", title: "นาย", firstName: "สมชาย", lastName: "รักดี", gender: "MALE" },
  { id: "t_m14", title: "นาย", firstName: "วีระ", lastName: "ชัยชนะ", gender: "MALE" },
  { id: "t_m15", title: "นาย", firstName: "โกศล", lastName: "นวลใย", gender: "MALE" },
];

function allRooms(): { number: string; floor: number }[] {
  const rooms: { number: string; floor: number }[] = [];
  for (const floor of [1, 2, 3, 4]) {
    for (let n = 1; n <= 12; n += 1) {
      rooms.push({ number: `${floor}${String(n).padStart(2, "0")}`, floor });
    }
  }
  return rooms;
}

function rentFor(number: string): number {
  if (featuredLeases[number]) {
    return featuredLeases[number].rent;
  }
  return number.endsWith("3") || number.endsWith("4") || number.endsWith("5") ? 3800 : 3500;
}

async function main(): Promise<void> {
  const now = new Date();
  const thisMonth = bangkokMonthRange(now, 0);
  const lastMonth = bangkokMonthRange(now, 1);
  const twoMonths = bangkokMonthRange(now, 2);
  const email = process.env.SEED_USER_EMAIL ?? "natee@suksan.local";
  const password = process.env.SEED_USER_PASSWORD ?? "dormplus123";
  if (
    process.env.NODE_ENV === "production" &&
    (!process.env.SEED_USER_PASSWORD || password === "dormplus123")
  ) {
    throw new Error("SEED_USER_PASSWORD must be set to a non-default value in production");
  }

  await prisma.$executeRaw`TRUNCATE TABLE "AuditLog"`;
  await prisma.chatMessage.deleteMany();
  await prisma.conversation.deleteMany();
  await prisma.tenantAccessToken.deleteMany();
  await prisma.tenantAccount.deleteMany();
  await prisma.fileAsset.deleteMany();
  await prisma.dormitoryInvitation.deleteMany();
  await prisma.loginThrottle.deleteMany();
  await prisma.message.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.maintenanceRequest.deleteMany();
  await prisma.payment.deleteMany();
  await prisma.expense.deleteMany();
  await prisma.lease.deleteMany();
  await prisma.tenant.deleteMany();
  await prisma.room.deleteMany();
  await prisma.dormitoryMember.deleteMany();
  await prisma.user.deleteMany();
  await prisma.dormitory.deleteMany();

  const user = await prisma.user.create({
    data: {
      id: USER_ID,
      email,
      passwordHash: hashSync(password, 10),
      displayName: "คุณนท ถาวร ศรีเสนพิลา",
      avatarUrl: "/images/owner-avatar.svg",
      role: "OWNER",
      isPlatformAdmin:
        process.env.SEED_PLATFORM_ADMIN === "true" || process.env.NODE_ENV !== "production",
    },
  });

  const dormitory = await prisma.dormitory.create({
    data: {
      id: DORM_ID,
      name: "หอพักสุขสันต์",
      plan: "PREMIUM",
    },
  });

  await prisma.dormitoryMember.create({
    data: {
      userId: user.id,
      dormitoryId: dormitory.id,
      role: "OWNER",
    },
  });

  const manager = await prisma.user.create({
    data: {
      id: "user_manager",
      email: "manager@suksan.local",
      passwordHash: hashSync(password, 10),
      displayName: "ผู้จัดการตัวอย่าง",
      role: "MANAGER",
    },
  });
  const staff = await prisma.user.create({
    data: {
      id: "user_staff",
      email: "staff@suksan.local",
      passwordHash: hashSync(password, 10),
      displayName: "พนักงานตัวอย่าง",
      role: "STAFF",
    },
  });
  await prisma.dormitoryMember.createMany({
    data: [
      { userId: manager.id, dormitoryId: dormitory.id, role: "MANAGER" },
      { userId: staff.id, dormitoryId: dormitory.id, role: "STAFF" },
    ],
  });

  const rooms = allRooms();
  for (const [index, room] of rooms.entries()) {
    const vacant = VACANT_ROOMS.has(room.number);
    const status: RoomStatus = vacant ? "VACANT" : "OCCUPIED";
    const featuredOffset = ["101", "102", "103", "104", "105"].indexOf(room.number);
    const updatedAt =
      featuredOffset >= 0 ? minutesAgo(now, featuredOffset) : minutesAgo(now, 60 + index);

    await prisma.room.create({
      data: {
        id: roomId(room.number),
        dormitoryId: dormitory.id,
        number: room.number,
        floor: room.floor,
        monthlyRent: baht(rentFor(room.number)),
        status,
        coverImageUrl: vacant ? "/images/room-vacant.svg" : "/images/room-occupied.svg",
        updatedAt,
      },
    });
  }

  const occupiedRooms = rooms.filter((room) => !VACANT_ROOMS.has(room.number));
  const assigned: TenantSeed[] = [];
  const namedByRoom: Record<string, (typeof namedTenants)[number]> = {
    "101": namedTenants[0],
    "102": namedTenants[1],
    "104": namedTenants[2],
    "105": namedTenants[3],
    "108": namedTenants[4],
  };
  const pool = [...extraFemale, ...extraMale];
  let poolIndex = 0;

  for (const room of occupiedRooms) {
    const named = namedByRoom[room.number];
    const person = named ?? pool[poolIndex++];
    const featured = featuredLeases[room.number];
    assigned.push({
      ...person,
      roomNumber: room.number,
      rent: rentFor(room.number),
      endDate: featured?.endDate ?? new Date("2026-06-30T17:00:00Z"),
    });
  }

  const males = assigned.filter((item) => item.gender === "MALE").length;
  const females = assigned.filter((item) => item.gender === "FEMALE").length;
  if (assigned.length !== 42 || males !== 18 || females !== 24) {
    throw new Error(`Tenant mix invalid: ${assigned.length} people, ${males} male, ${females} female`);
  }

  for (const tenant of assigned) {
    await prisma.tenant.create({
      data: {
        id: tenant.id,
        dormitoryId: dormitory.id,
        title: tenant.title,
        firstName: tenant.firstName,
        lastName: tenant.lastName,
        gender: tenant.gender,
        avatarUrl: null,
      },
    });

    await prisma.lease.create({
      data: {
        id: `lease_${tenant.roomNumber}`,
        roomId: roomId(tenant.roomNumber),
        tenantId: tenant.id,
        startDate: new Date("2025-01-01T17:00:00Z"),
        endDate: tenant.endDate,
        rent: baht(tenant.rent),
        deposit: baht(tenant.rent),
        status: "ACTIVE",
      },
    });
  }

  const portalAccount = await prisma.tenantAccount.create({
    data: {
      id: "portal_tenant_101",
      tenantId: assigned[0].id,
      email: "tenant101@suksan.local",
      passwordHash: hashSync(password, 10),
    },
  });
  const conversation = await prisma.conversation.create({
    data: {
      id: "conversation_tenant_101",
      dormitoryId: dormitory.id,
      tenantId: assigned[0].id,
    },
  });
  await prisma.chatMessage.create({
    data: {
      id: "chat_seed",
      conversationId: conversation.id,
      senderType: "TENANT",
      senderTenantAccountId: portalAccount.id,
      body: "ขอสอบถามเรื่องค่าเช่าครับ",
    },
  });

  const recentPayments = [
    { room: "101", amount: 3500, paidAt: minutesAgo(now, 7), id: "p_1" },
    { room: "102", amount: 3500, paidAt: minutesAgo(now, 30), id: "p_2" },
    { room: "104", amount: 3800, paidAt: minutesAgo(now, 102), id: "p_3" },
    { room: "105", amount: 3800, paidAt: minutesAgo(now, 172), id: "p_4" },
    { room: "108", amount: 3500, paidAt: minutesAgo(now, 28 * 60), id: "p_5" },
  ];

  for (const payment of recentPayments) {
    await prisma.payment.create({
      data: {
        id: payment.id,
        leaseId: `lease_${payment.room}`,
        amount: baht(payment.amount),
        period: thisMonth.period,
        status: "PAID",
        paidAt: payment.paidAt,
      },
    });
  }

  const recentTotal = recentPayments.reduce((sum, item) => sum + item.amount, 0);
  let remainingThisMonth = 126500 - recentTotal;
  const otherOccupied = assigned.filter(
    (item) => !recentPayments.some((payment) => payment.room === item.roomNumber),
  );

  for (const [index, tenant] of otherOccupied.entries()) {
    if (remainingThisMonth <= 0) {
      break;
    }
    const isLast = index === otherOccupied.length - 1;
    const amount = isLast ? remainingThisMonth : Math.min(tenant.rent, remainingThisMonth);
    await prisma.payment.create({
      data: {
        leaseId: `lease_${tenant.roomNumber}`,
        amount: baht(amount),
        period: thisMonth.period,
        status: "PAID",
        paidAt: minutesAgo(now, 3 * 24 * 60 + index),
      },
    });
    remainingThisMonth -= amount;
  }

  if (remainingThisMonth !== 0) {
    throw new Error(`This month income remainder ${remainingThisMonth}`);
  }

  await prisma.payment.create({
    data: {
      leaseId: "lease_101",
      amount: baht(112900),
      period: lastMonth.period,
      status: "PAID",
      paidAt: new Date(lastMonth.start.getTime() + 5 * 24 * 60 * 60_000),
    },
  });
  await prisma.payment.create({
    data: {
      leaseId: "lease_101",
      amount: baht(105200),
      period: twoMonths.period,
      status: "PAID",
      paidAt: new Date(twoMonths.start.getTime() + 5 * 24 * 60 * 60_000),
    },
  });

  const expenses = [
    { period: thisMonth, total: 52300, spentAt: new Date(thisMonth.start.getTime() + 3 * 24 * 60 * 60_000) },
    { period: lastMonth, total: 49800, spentAt: new Date(lastMonth.start.getTime() + 3 * 24 * 60 * 60_000) },
    { period: twoMonths, total: 47600, spentAt: new Date(twoMonths.start.getTime() + 3 * 24 * 60 * 60_000) },
  ];

  for (const expense of expenses) {
    await prisma.expense.create({
      data: {
        dormitoryId: dormitory.id,
        category: "ค่าน้ำ-ไฟส่วนกลาง",
        amount: baht(Math.round(expense.total * 0.4)),
        spentAt: expense.spentAt,
      },
    });
    await prisma.expense.create({
      data: {
        dormitoryId: dormitory.id,
        category: "ซ่อมบำรุง",
        amount: baht(Math.round(expense.total * 0.25)),
        spentAt: new Date(expense.spentAt.getTime() + 36 * 60 * 60_000),
      },
    });
    const used = Math.round(expense.total * 0.4) + Math.round(expense.total * 0.25);
    await prisma.expense.create({
      data: {
        dormitoryId: dormitory.id,
        category: "เงินเดือน",
        amount: baht(expense.total - used),
        spentAt: new Date(expense.spentAt.getTime() + 72 * 60 * 60_000),
      },
    });
  }

  const maintenance: { id: string; room: string; title: string; status: MaintenanceStatus }[] = [
    { id: "m_1", room: "203", title: "น้ำรั่วในห้องน้ำ", status: "PENDING" },
    { id: "m_2", room: "305", title: "หลอดไฟทางเดินเสีย", status: "IN_PROGRESS" },
    { id: "m_3", room: "110", title: "แอร์ไม่เย็น", status: "IN_PROGRESS" },
  ];

  for (const item of maintenance) {
    await prisma.maintenanceRequest.create({
      data: {
        id: item.id,
        roomId: roomId(item.room),
        title: item.title,
        status: item.status,
        createdAt: hoursAgo(now, 1),
      },
    });
  }

  await prisma.notification.createMany({
    data: [
      {
        id: "n_pay",
        dormitoryId: dormitory.id,
        type: "PAYMENT_RECEIVED",
        title: "ผู้เช่าชำระค่าเช่า",
        body: "ห้อง 101 - 3,500 บาท",
        href: "/finance",
        createdAt: minutesAgo(now, 7),
        readAt: null,
      },
      {
        id: "n_maint",
        dormitoryId: dormitory.id,
        type: "MAINTENANCE_NEW",
        title: "มีแจ้งซ่อมใหม่",
        body: "ห้อง 203 - น้ำรั่วในห้องน้ำ",
        href: "/maintenance/m_1",
        createdAt: hoursAgo(now, 1),
        readAt: null,
      },
      {
        id: "n_lease",
        dormitoryId: dormitory.id,
        type: "LEASE_EXPIRING",
        title: "ใกล้หมดสัญญาเช่า",
        body: "ห้อง 110 - เหลือ 15 วัน",
        href: "/leases",
        createdAt: hoursAgo(now, 5),
        readAt: null,
      },
      {
        id: "n_room",
        dormitoryId: dormitory.id,
        type: "ROOM_AVAILABLE",
        title: "ห้องว่างพร้อมให้เช่า",
        body: "ห้อง 103 - 3,800 บาท/เดือน",
        href: "/rooms/r_103",
        createdAt: hoursAgo(now, 7),
        readAt: hoursAgo(now, 6),
      },
    ],
  });

  const secondDorm = await prisma.dormitory.create({
    data: {
      id: "d_2",
      name: "หอพักตัวอย่าง",
      plan: "FREE",
    },
  });
  await prisma.dormitoryMember.create({
    data: { userId: user.id, dormitoryId: secondDorm.id, role: "OWNER" },
  });
  await prisma.room.createMany({
    data: [
      {
        id: "r2_101",
        dormitoryId: secondDorm.id,
        number: "101",
        floor: 1,
        monthlyRent: baht(3200),
        status: "VACANT",
        coverImageUrl: "/images/room-vacant.svg",
        updatedAt: now,
      },
      {
        id: "r2_102",
        dormitoryId: secondDorm.id,
        number: "102",
        floor: 1,
        monthlyRent: baht(3200),
        status: "VACANT",
        coverImageUrl: "/images/room-vacant.svg",
        updatedAt: now,
      },
    ],
  });
  await prisma.notification.create({
    data: {
      id: "n2_room",
      dormitoryId: secondDorm.id,
      type: "ROOM_AVAILABLE",
      title: "ห้องว่างพร้อมให้เช่า",
      body: "ห้อง 101 - 3,200 บาท/เดือน",
      href: "/rooms/r2_101",
      createdAt: hoursAgo(now, 2),
    },
  });
  await prisma.message.create({
    data: {
      id: "msg_seed",
      dormitoryId: dormitory.id,
      authorId: user.id,
      body: "ยินดีต้อนรับสู่ DormPlus",
    },
  });

  console.info(
    `Seeded ${dormitory.name} with ${assigned.length} tenants (${males} male / ${females} female). Login ${email}`,
  );
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error: unknown) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
