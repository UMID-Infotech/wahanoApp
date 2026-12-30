import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import ts from "typescript";

// Render the actual TSX with small, isolated native and router doubles. No API,
// database, device session or production data is accessed by these tests.
const jsx = (type, props, key) => ({ type, props, key });
const native = {
  ScrollView: "ScrollView",
  View: "View",
  Pressable: "Pressable",
  RefreshControl: "RefreshControl",
  StyleSheet: { create: (styles) => styles },
  Alert: { alert() {} },
  useWindowDimensions: () => ({ width: 390 }),
};
const shared = {
  "react/jsx-runtime": { jsx, jsxs: jsx, Fragment: "Fragment" },
  "react-native": native,
  react: { useState: (initial) => [initial, () => {}], useCallback: (fn) => fn },
};
const theme = load("../../packages/theme/cards.ts");
const driver = load("../../packages/theme/driver.ts", { "./cards": theme });
const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24 };
const colors = { brand: { 600: "navy" }, copy: { 400: "grey", 700: "grey", 900: "navy" } };
const homeConstants = {
  SERVICE_GRID_COLUMNS: 3, SERVICE_GRID_GAP: 10,
  HOME_SERVICES_TITLE: "Everything for your drive",
  HOME_EMPTY_TITLE: "No services", HOME_EMPTY_MESSAGE: "Refresh",
  HOME_STALE_NOTICE: "Stale",
};

function load(path, mocks = {}) {
  const code = ts.transpileModule(readFileSync(new URL(path, import.meta.url), "utf8"), {
    compilerOptions: {
      target: ts.ScriptTarget.ES2022,
      module: ts.ModuleKind.CommonJS,
      jsx: ts.JsxEmit.ReactJSX,
      esModuleInterop: true,
    },
  }).outputText;
  const exports = {};
  new Function("exports", "require", code)(exports, (key) => {
    if (Object.hasOwn(mocks, key)) return mocks[key];
    if (Object.hasOwn(shared, key)) return shared[key];
    if (key.endsWith("/context/CompanyContext")) return { useCompany: () => ({brandName:"Test Brand"}) };
    if (key.endsWith("/theme/cards")) return theme;
    if (key.endsWith("/theme/driver")) return driver;
    if (key.endsWith("/theme/colors")) return { colors };
    if (key.endsWith("/theme/spacing")) return { spacing, radius: { lg: 16 } };
    if (key.endsWith("/constants/homeConstants")) return homeConstants;
    if (key.endsWith("/hooks/useContentBottomPadding")) return { useContentBottomPadding: () => 96 };
    // Unrelated Home components are leaves, not simulated integrations.
    if (/components\//.test(key) || /^\.\/PartnerBanner$/.test(key)) return key.split("/").at(-1);
    throw Error(`Unexpected test dependency ${key}`);
  });
  return exports;
}

function* nodes(node) {
  if (Array.isArray(node)) { for (const child of node) yield* nodes(child); return; }
  if (node && typeof node === "object" && node.props) {
    yield node;
    yield* nodes(node.props.children);
  }
}
const find = (root, predicate) => [...nodes(root)].find(predicate);
const list = (root, type) => [...nodes(root)].filter((node) => node.type === type);

const { default: Catalogue, catalogueLayout } = load("./src/components/services/ServiceCatalogueCards.tsx", {
  "./ServiceCard": "ServiceCard",
});
const services = Array.from({ length: 7 }, (_, i) => ({
  id: `s${i}`, name: i === 5 ? "Vehicle Document Management" : `Service ${i}`,
  slug: i === 6 ? "" : `slug-${i}`,
}));

test("slider uses equal full-size cards, keeps every item in API order and navigates by slug", () => {
  const opened = [];
  const tree = Catalogue({ services, width: 328, mode: "slider", onServicePress: (s) => opened.push(s.slug) });
  assert.equal(tree.type, "ScrollView");
  assert.equal(tree.props.horizontal, true);
  const cards = list(tree, "ServiceCard");
  assert.deepEqual(cards.map((c) => c.props.service.id), services.map((s) => s.id));
  assert.deepEqual(cards.map((c) => c.props.gradientIndex), [0, 1, 2, 3, 4, 5, 6]);
  assert.equal(new Set(cards.map((c) => c.props.width)).size, 1);
  assert.ok(cards.every((c) => !c.props.compact));
  cards[5].props.onPress(cards[5].props.service);
  assert.deepEqual(opened, ["slug-5"]);
  assert.equal(cards[6].props.onPress, undefined);
});

test("responsive grid fits the viewport and has no service count limit", () => {
  for (const width of [248, 288, 328, 358, 398, 736]) {
    const grid = catalogueLayout(width, "grid");
    assert.equal(grid.columns, width < 280 ? 2 : 3);
    assert.ok(grid.width * grid.columns + 10 * (grid.columns - 1) <= width);
    const slider = catalogueLayout(width, "slider");
    assert.ok(slider.width >= 104 && slider.width <= 156);
  }
  const items = Array.from({ length: 25 }, (_, i) => ({ id: String(i), slug: String(i) }));
  const tree = Catalogue({ services: items, width: 358, mode: "grid", onServicePress() {} });
  assert.equal(tree.type, "View");
  assert.equal(list(tree, "ServiceCard").length, 25);
  assert.equal(list(tree, "ServiceCard").at(-1).props.gradientIndex, 24);
  assert.equal(list(Catalogue({ services: [], width: 358, mode: "grid", onServicePress() {} }), "ServiceCard").length, 0);
});

test("regular cards allow complete service names instead of the compact three-line cap", () => {
  const { default: Card } = load("./src/components/services/ServiceCard.tsx", {
    "../common/WahanoCard": "WahanoCard",
    "../common/AppIcon": "AppIcon",
    "../common/AppText": "AppText",
    "expo-image": { Image: "Image" },
  });
  const service = { ...services[5], icon: "" };
  const card = Card({ service, width: 108, gradientIndex: 5 });
  const name = list(card, "AppText")[0];
  assert.equal(card.props.variant, "service");
  assert.equal(card.props.gradientIndex, 5);
  assert.equal(name.props.children, "Vehicle Document Management");
  assert.equal(name.props.numberOfLines, undefined);
});

const calls = [];
const router = { navigate: (path) => calls.push(path), push: (path) => calls.push(path) };
const refresh = () => {};
let state = { status: "success", services, refresh, retry: refresh, isRefreshing: false };
const navMocks = {
  "expo-router": { useRouter: () => router },
  "../../hooks/useServices": { useServices: () => state },
  "../../components/services/ServiceCatalogueCards": { __esModule: true, default: "Catalogue", catalogueLayout },
};

test("Services screen shows server list, correct footer state, details route and all data states", () => {
  const { default: Screen } = load("./src/screens/home/ServicesScreen.tsx", navMocks);
  const tree = Screen();
  assert.equal(tree.props.activeTab, "menu");
  const grid = list(tree, "Catalogue")[0];
  assert.equal(grid.props.mode, "grid");
  assert.equal(grid.props.services, services);
  grid.props.onServicePress(services[0]);
  assert.deepEqual(calls.pop(), { pathname: "/service/[slug]", params: { slug: "slug-0" } });
  grid.props.onServicePress(services[6]);
  assert.equal(calls.length, 0);
  assert.equal(list(tree, "ScrollView")[0].props.refreshControl.props.onRefresh, refresh);
  state = { ...state, status: "loading" };
  assert.equal(list(Screen(), "Skeleton").length, 6);
  state = { ...state, status: "error", errorMessage: "offline" };
  assert.equal(list(Screen(), "ErrorState")[0].props.onRetry, refresh);
  state = { ...state, status: "success", services: [] };
  assert.ok(list(Screen(), "EmptyState").length);
  state = { ...state, services, isStale: true };
  assert.ok(find(Screen(), (node) => node.props.children === "Stale"));
  state = { ...state, isStale: false };
});

test("Home View All and bottom Menu navigate to the current destinations", () => {
  const { default: Home } = load("./src/screens/home/HomeScreen.tsx", {
    ...navMocks,
    "../../hooks/useFaqs": { useFaqs: () => ({ faqs: [], refresh }) },
    "../../hooks/useRemoteData": { useRemoteData: () => ({ data: [], status: "success", refresh }) },
    "../../api/tutorials": { fetchTutorials: refresh },
    "../../api/education": { fetchEducationVideos: refresh },
    "../../constants/serviceBanners": { serviceBanners: [] },
  });
  // The header and catalogue are passed as ScreenGradient's trailing slot.
  const section = list(Home(), "ScreenGradient")[0].props.trailing;
  assert.deepEqual(list(Home(), "PartnerBanner").map(n => !!n.props.chalanPay), [false, true]);
  const cta = find(section, (node) => node.props.accessibilityLabel === "View all services");
  assert.ok(cta);
  cta.props.onPress();
  assert.equal(calls.pop(), "/services");
  const slider = list(section, "Catalogue")[0];
  assert.equal(slider.props.mode, "slider");
  slider.props.onServicePress(services[1]);
  assert.deepEqual(calls.pop(), { pathname: "/service/[slug]", params: { slug: "slug-1" } });

  const { default: ScreenLayout } = load("./src/components/layout/ScreenLayout.tsx", {
    "expo-router": { useRouter: () => router, useFocusEffect: () => {} },
    "../../context/WalletContext": { useWallet: () => ({ data: { account: { value: 0, available: 0, locked: 38 } }, refresh }) },
    "../../context/InboxContext": { useInbox: () => ({ unread: 2, refresh }) },
    "../../api/apiClient": {},
    "../../hooks/useSession": { useSession: () => ({ status: "ready", user: null }) },
    "../common/Header": "Header",
    "./Footer": "Footer",
  });
  const footer = list(ScreenLayout({ activeTab: "home", children: null }), "Footer")[0];
  footer.props.onTabPress("menu");
  assert.equal(calls.pop(), "/menu");
  footer.props.onTabPress("home");
  assert.equal(calls.pop(), "/");
  footer.props.onTabPress("rides");
  assert.equal(calls.pop(), "/rides");
  footer.props.onTabPress("purchases");
  assert.equal(calls.pop(), "/my-purchase");
  const header = list(ScreenLayout({ activeTab: "home", children: null }), "Header")[0];
  assert.equal(header.props.unreadCount, 2);
  header.props.onNotificationsPress();
  assert.equal(calls.pop(), "/login");
  assert.equal(header.props.availableCoins, 0);
  assert.equal(header.props.lockedCoins, 38);
  header.props.onWalletPress();
  assert.equal(calls.pop(), "/wallet");
  assert.equal(calls.length, 0);
});

test("detail route is separate and renders the shared menu footer without a Back button", () => {
  let params = { slug: "abc", from: "services" };
  const { default: Route } = load("./src/app/service/[slug].tsx", {
    "expo-router": { useLocalSearchParams: () => params },
    "../../screens/home/ServiceDetailsScreen": "DetailsScreen",
  });
  assert.equal(Route().props.slug, "abc");
  params = { slug: "abc" };
  const details = readFileSync(new URL("./src/screens/home/ServiceDetailsScreen.tsx", import.meta.url), "utf8");
  assert.match(details, /<ScreenLayout activeTab="menu">/);
  assert.match(details, /useContentBottomPadding\(\)/);
  assert.doesNotMatch(details, /accessibilityLabel="Back"/);
  assert.equal(Route().props.slug, "abc");
  assert.match(readFileSync(new URL("./src/app/services.tsx", import.meta.url), "utf8"), /screens\/home\/ServicesScreen/);
});

test("header distinguishes locked and available coins and never shows guest balance as zero", () => {
  const { default: Header } = load("./src/components/common/Header.tsx", {
    "../../location/foreground": { testLocation() {} },
    "./WahanoLogo": "WahanoLogo",
    "expo-image": { Image: "Image" },
    "react-native-safe-area-context": { useSafeAreaInsets: () => ({ left: 0, right: 0, top: 0 }) },
    "../../constants/authConstants": { LOGIN_BUTTON_LABEL: "Login" },
    "../../theme/colors": { colors: { ...colors, accent: { yellow: "yellow" }, action: "navy", paper: "white" } },
    "../../utils/nameUtils": { getInitials: () => "AM" },
    "./AppIcon": "AppIcon",
    "./AppText": "AppText",
    "./Button": "Button",
  });
  const oldDev = globalThis.__DEV__;
  globalThis.__DEV__ = false;
  try {
    const props = { userName: "Driver", onLoginPress() {}, availableCoins: 0, lockedCoins: 38 };
    assert.ok(find(Header(props), n => n.props.accessibilityLabel === "Test Brand home"));
    const rows = list(Header(props), "AppText").map(n => Array.isArray(n.props.children) ? n.props.children.join("") : n.props.children);
    assert.ok(rows.includes("0 available"));
    assert.ok(rows.includes("38 locked"));
    const wallet = find(Header(props), n => n.props.accessibilityLabel === "Wallet: 0 available coins, 38 locked coins");
    assert.ok(wallet);
    assert.ok(find(Header({ ...props, userName: null }), n => n.props.accessibilityLabel === "Wallet balance unavailable"));
    assert.ok(find(Header({ ...props, lockedCoins: undefined }), n => n.props.accessibilityLabel === "Wallet balance unavailable"));
  } finally {
    if (oldDev === undefined) delete globalThis.__DEV__;
    else globalThis.__DEV__ = oldDev;
  }
});

test("wallet card shows total and separately values available, locked and reserved coins", () => {
  const { WalletBalanceCard } = load("./src/screens/account/AccountHistoryScreens.tsx", {
    "expo-router": { useRouter: () => router },
    "../../api/accountHistoryApi": {},
    "../../context/WalletContext": {},
    "../../hooks/useAccountData": {},
    "../../theme/colors": { colors: { ...colors, accent: { yellow: "yellow" }, paper: "white" } },
  });
  const text = (node) => list(node, "AppText").map(n => Array.isArray(n.props.children) ? n.props.children.join("") : n.props.children);
  const wallet = { account: { available: 0, locked: 38, reserved: 0, value: 0, redeemed: 5, expired: 3, next: "2027-06-28T00:00:00Z" }, rules: { coinPaise: 100 } };
  const zero = text(WalletBalanceCard({ wallet }));
  for (const label of ["38 coins", "Total value: ₹38", "Available balance", "₹0", "0 coins", "Locked balance", "₹38", "Next unlock: 28 Jun 2027"]) assert.ok(zero.includes(label), label);
  const mixed = text(WalletBalanceCard({ wallet: { ...wallet, account: { ...wallet.account, available: 4, locked: 3, reserved: 2, value: 1000 }, rules: { coinPaise: 250 } } }));
  for (const label of ["9 coins", "Total value: ₹22.5", "₹10", "₹7.5", "Reserved: 2 coins"]) assert.ok(mixed.includes(label), label);
});

test("Menu keeps only the All Services catalogue entry and hides retired placeholders", () => {
  const { default: Menu } = load("./src/screens/menu/MenuScreen.tsx", {
    "expo-router": { useRouter: () => router },
    "../../context/CompanyContext": { useCompany: () => null },
    "../../hooks/useSession": {
      useSession: () => ({ status: "authenticated" }),
    },
    "../../theme/colors": {
      colors: { ...colors, accent: { yellow: "yellow" } },
    },
  });
  const screen = Menu();
  const content = screen.props.children(() => {});
  const rows = [...nodes(content)].filter((n) => n.type?.name === "Row");
  const sections = [...nodes(content)].filter(
    (n) => n.type?.name === "Section",
  );
  assert.deepEqual(
    rows.map((r) => r.props.label),
    ["All Services", "Log out"],
  );
  rows[0].props.action();
  assert.equal(calls.pop(), "/services");
  const labels = sections.flatMap((section) =>
    section.props.items.map((item) => item.label),
  );
  sections.flatMap(s => s.props.items).find(i => i.label === "Notifications").action();
  assert.equal(calls.pop(), "/notifications");
  assert.ok(!labels.includes("Verification") && !labels.includes("Offers"));
  const items = sections.flatMap(s => s.props.items);
  items.find(i => i.label === "Tutorials").action();
  assert.equal(calls.pop(), "/educational-videos");
  items.find(i => i.label === "Terms & Conditions").action();
  assert.equal(calls.pop(), "/terms");
  assert.ok(!labels.includes("Privacy Policy") && !labels.includes("Terms"));
  for (const label of [
    "Profile",
    "Wallet",
    "My Review & Rating",
    "Rides",
    "My Purchase",
    "Payment Requests",
    "Payment History",
    "Notifications",
    "Complaints",
    "FAQs",
  ]) {
    assert.ok(labels.includes(label), label);
  }
});

test("driver submits a coming soon complaint and sees the expanded receipt", async () => {
  const state = [], posts = [];
  let index = 0;
  const data = {
    name: "Test Driver", phone: "9000000001", rows: [],
    services: ["Active", "Inactive", "Coming Soon"].map((state, i) => ({
      state, id: String(i), name: "Service " + i,
    })),
  };
  const { default: Screen } = load("./src/screens/support/ComplaintsScreen.tsx", {
    react: {
      useRef: current => ({ current }),
      useState(initial) {
        const key = index++;
        return [state[key] ?? initial, value => { state[key] = value; }];
      },
    },
    "react-native": { ...native, Platform: { OS: "android" }, TextInput: "TextInput" },
    "expo-router": { useRouter: () => router, useLocalSearchParams: () => ({}) },
    "../../theme/colors": { colors: { ...colors, accent: { yellow: "yellow" } } },
    "../../hooks/useSession": { useSession: () => ({ user: { id: "a" }, status: "authenticated" }) },
    "../../hooks/useAccountData": { useAccountData: () => ({ data, refresh() {} }) },
    "../../api/apiClient": { async apiRequest(path, options) {
      posts.push({path, ...options});
      data.rows.push({id:"CMP-test", status:"Open", service:"Service 2",
        comment:options.body.comment, created:"2026-01-01T12:00:00Z", history:[]});
      return {id:"CMP-test"};
    }},
  });
  function render() {
    index = 0;
    return Screen().props.children.type();
  }
  const button = label => find(render(), n => n.props.label === label).props;
  button("Raise a complaint").onPress();
  assert.equal(button("Submit complaint").disabled, true);
  list(render(),"Pressable")[0].props.onPress();
  const choices = list(render(),"Pressable");
  assert.equal(choices.length, 4);
  assert.deepEqual(choices.slice(1).map(c => list(c, "AppText").map(n => n.props.children)), [["Service 0"], ["Service 1"], ["Service 2"]]);
  choices[3].props.onPress();
  assert.equal(list(list(render(), "Pressable")[0], "AppText")[0].props.children, "Service 2");
  list(render(),"TextInput")[0].props.onChangeText("  Help  ");
  const submit = button("Submit complaint");
  assert.equal(submit.disabled, false);
  await Promise.all([submit.onPress(),submit.onPress()]);
  assert.deepEqual(posts,[{path:"/api/driver/complaints",method:"POST",body:{service:"2",comment:"Help"}}]);
  const labels = list(render(),"AppText").map(n => n.props.children).flat();
  for(const label of ["CMP-test","Open","Help","Status history"]) assert.ok(labels.includes(label),label);
});

test("inbox reads a notification, checks the owned complaint and opens the matching ticket", async () => {
  let index = 0, focus;
  const state = [], requests = [];
  const path = "/api/driver/notifications";
  const { default: Screen } = load("./src/screens/settings/NotificationsScreen.tsx", {
    react: {
      useCallback: f => f, useEffect() {},
      useRef(initial) { const i = index++; return state[i] ??= { current: initial }; },
      useState(initial) {
        const i = index++;
        state[i] ??= initial;
        return [state[i], val => { state[i] = typeof val === "function" ? val(state[i]) : val; }];
      },
    },
    "react-native": { ...native, FlatList: "FlatList" },
    "expo-router": { useRouter: () => router, useFocusEffect: fn => { focus = fn; } },
    "../../theme/colors": { colors: { ...colors, accent: { yellow: "yellow" } } },
    "../../context/InboxContext": { useInbox: () => ({ unread: 1, refresh() {} }), inboxPath: path, deviceStatus: async () => ({enabled: false}) },
    "../../hooks/useSession": { useSession: () => ({ user: { id: "a" }, status: "authenticated" }) },
    "../../api/apiClient": { async apiRequest(url) {
      requests.push(url);
      if (url === path) return { rows: [{id:"bill",event:"payment_request",requestId:"req1",body:"Payment",createdAt:new Date().toISOString()},{ id: "abc", event: "complaint_status", complaintId: "42", body: "Under review", createdAt: new Date().toISOString() }] };
      if (url === "/api/driver/complaints") return { rows: [{ id: "CMP-42" }] };
      return {};
    }},
  });
  function render() { index = 0; return Screen().props.children.type().props; }
  render();
  const blur = focus();
  await new Promise(resolve => setImmediate(resolve));
  const view = render();
  view.renderItem({item:view.data[1]}).props.onPress();
  await new Promise(resolve => setImmediate(resolve));
  assert.deepEqual(requests,[path,path+"/abc/read","/api/driver/complaints"]);
  assert.ok(render().data[1].readAt);
  assert.deepEqual(calls.pop(),{pathname:"/complaints",params:{ticket:"CMP-42"}});
  view.renderItem({item:view.data[0]}).props.onPress();
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(requests.at(-1),path+"/bill/read");
  assert.deepEqual(calls.pop(),{pathname:"/payment-request",params:{id:"req1"}});
  blur();
});

test("Expo Go skips the native push module and keeps the driver inbox active", async () => {
  for (const OS of ["android", "ios"]) {
    const requests = [], effects = [];
    const inbox = load("./src/context/InboxContext.tsx", {
      expo: { isRunningInExpoGo: () => true },
      "expo-constants": { executionEnvironment: "bare" },
      "expo-router": { useRouter: () => router },
      "react-native": { Platform: { OS }, AppState: { addEventListener: () => ({ remove() {} }) } },
      react: { createContext: () => ({Provider:"Provider"}), useEffect: f => effects.push(f) },
      "../hooks/useSession": { useSession: () => ({status:"authenticated",user:{id:"test"}}) },
      "../hooks/useAccountData": { useAccountResource: refresh => ({data:{unreadCount:3},refresh}) },
      "../api/apiClient": {apiRequest: async path => requests.push(path)},
      get "expo-notifications"() { requests.push("unexpected push module"); return {}; },
    });
    const view = inbox.InboxProvider({children:null});
    const cleanup = effects[0]();
    try {
      assert.equal(view.props.value.unread,3);
      await view.props.value.refresh();
      assert.deepEqual(await inbox.deviceStatus(),{enabled:false,registered:false});
      await assert.rejects(inbox.changePush(true), /native WAHANO build/);
      assert.deepEqual(requests,["/api/driver/notifications/unread-count"]);
    } finally { cleanup(); }
  }
});

test("custom requests keep the full amount, lock double taps and retry verification without another order", async () => {
  const bill = {_id:"req1", driver:"driver1", service:{_id:"support",name:"Support"}, status:"pending", amountPaise:20000, purpose:"Service fee",createdAt:new Date().toISOString()};
  const order = {keyId:"test",orderId:"order_1",currency:"INR",amount:20000};
  const requests = [], state = [];
  let index=0, checks=0, accepted=false, available=true;
  const api = load("./src/api/paymentRequests.ts",{
    "./apiClient":{async apiRequest(path,options){
      requests.push({path,body:options.body});
      if(path.endsWith("/order"))return order;
      if(++checks===1)throw Error("Timeout");
      return {status:"paid"};
    }}
  });
  const {default:Screen}=load("./src/screens/wallet/PaymentRequestDetailsScreen.tsx",{
    react:{
      useRef(initial){const i=index++;return state[i]??={current:initial}},
      useState(initial){const i=index++;return [state[i]??initial,v=>{state[i]=v}]},
    },
    "expo-router":{useLocalSearchParams:()=>({id:"req1"}),useRouter:()=>router},
    "../../api/paymentRequests":api,
    "../../hooks/usePaymentConsent":{usePaymentConsent:()=>({checked:accepted && available, requireCurrent:async()=>{if(!accepted || !available)throw Error("Terms unavailable");return {accepted:true};}})},
    "../../hooks/useSession":{useSession:()=>({status:"authenticated",user:{id:"driver1",name:"Test"}})},
    "../../hooks/useAccountData":{useAccountData:()=>({data:[bill],refresh:async()=>{}})},
    "../../context/InboxContext":{useInbox:()=>({refresh:async()=>{}})},
    "../../theme/colors":{colors:{...colors,accent:{yellow:"yellow"}}},
  });
  const render=()=>{index=0;const child=Screen().props.children;return child.type(child.props)};
  const button=label=>find(render(),n=>n.props.label===label)?.props;
  const flush=()=>new Promise(resolve=>setImmediate(resolve));
  bill.driver="other";
  assert.equal(button("Pay Now · ₹200.00"),undefined);
  bill.driver="driver1";
  assert.equal(button("Pay Now · ₹200.00").disabled,true);
  button("Pay Now · ₹200.00").onPress();
  await flush();
  assert.equal(requests.length,0);
  accepted=true; available=false;
  assert.equal(button("Pay Now · ₹200.00").disabled,true);
  button("Pay Now · ₹200.00").onPress();
  await flush();
  assert.equal(requests.length,0);
  available=true;
  const pay=button("Pay Now · ₹200.00");
  assert.equal(pay.disabled,false);
  pay.onPress();pay.onPress();
  await flush();
  assert.deepEqual(requests,[{path:"/api/driver/payment-requests/req1/order",body:{consent:{accepted:true}}}]);
  const proof={razorpayPaymentId:"pay_1",razorpayOrderId:order.orderId,razorpaySignature:"synthetic"};
  list(render(),"RazorpayModal")[0].props.onResult({type:"success",proof});
  await flush();
  assert.equal(button("Pay Now · ₹200.00"),undefined);
  available=false; accepted=false;
  button("Retry verification").onPress();
  await flush();
  assert.equal(button("Pay Now · ₹200.00"),undefined);
  assert.equal(button("Retry verification"),undefined);
  assert.equal(requests.length,3);
  for(const r of requests.slice(1))assert.deepEqual(r,{path:"/api/driver/payment-requests/req1/verify",body:proof});
  for(const status of ["paid","cancelled"])await assert.rejects(api.openBill({...bill,status}),/no longer payable/);
  assert.equal(api.payable({...bill,status:"failed"}),true);
  order.amount=100;
  await assert.rejects(api.openBill(bill),/do not match/);
});

test("Chalan Pay uses the inverse banner and preserves the guest intent and partner route", () => {
  let status = "guest";
  const {default: Banner} = load("./src/screens/home/PartnerBanner.tsx", {
    "expo-router": { useRouter: () => router },
    "../../hooks/useSession": { useSession: () => ({status}) },
    "../../theme/colors": {colors: {...colors, brand:{950:"navy",600:"navy"}, accent:{yellow:"yellow"}}},
  });
  Banner({}).props.onPress();
  assert.equal(calls.pop(),"/partner-enquiry");
  const card = Banner({chalanPay:true});
  assert.equal(card.props.style[1].backgroundColor,"yellow");
  const icon = list(card,"AppIcon")[0].props;
  assert.equal(icon.color,"navy");
  assert.equal(driver.assetUrl("https://ik.imagekit.io/wahano/",icon.assetPath),
    "https://ik.imagekit.io/wahano/wahano/icons/services/chalan-pay.svg");
  card.props.onPress();
  assert.deepEqual(calls.pop(),{pathname:"/login",params:{intent:"chalan-pay"}});
  status="authenticated";
  Banner({chalanPay:true}).props.onPress();
  assert.deepEqual(calls.pop(),{pathname:"/complaints",params:{intent:"chalan-pay"}});
});

test("Chalan Pay opens the form and submits the matched service ID after loading", async () => {
  const state=[], posts=[];
  let data,index=0;
  const {default:Screen}=load("./src/screens/support/ComplaintsScreen.tsx",{
    react:{
      useRef: current=>({current}),
      useState(initial){const i=index++; return [state[i]??initial,v=>{state[i]=v}]},
    },
    "react-native": {...native,Platform:{OS:"android"},TextInput:"TextInput"},
    "expo-router": {useRouter:()=>router,useLocalSearchParams:()=>({intent:"chalan-pay"})},
    "../../theme/colors": { colors: {...colors,accent:{yellow:"yellow"}} },
    "../../hooks/useSession": {useSession:()=>({user:{id:"a"},status:"authenticated"})},
    "../../hooks/useAccountData": {useAccountData:()=>({data,loading:!data,refresh(){}})},
    "../../api/apiClient": {async apiRequest(url,opts){posts.push(opts.body);return {id:"CMP-test"}}},
  });
  const render=()=>{index=0;return Screen().props.children.type()};
  const submit=()=>find(render(),n=>n.props.label==="Submit complaint").props;
  render();
  data={rows:[],services:[{name:"Other",id:"other",state:"Active"}]};
  list(render(),"TextInput")[0].props.onChangeText("Please help");
  assert.equal(submit().disabled,true);
  data.services.push({name:"Chalan Pay",id:"correct",state:"Coming Soon"});
  assert.equal(submit().disabled,false);
  await submit().onPress();
  assert.deepEqual(posts,[{service:"correct",comment:"Please help"}]);
});

function legalFixture() {
  return {
    services: [{_id:"a",slug:"safar",name:"Safar"},{_id:"b",slug:"review",name:"Review"},{_id:"c",slug:"other",name:"Other"}],
    content:[{service:"a",locale:"en",terms:"Synthetic English terms\nLine two"},{service:"a",locale:"hi",terms:"Synthetic Hindi terms"},{service:"b",locale:"en",terms:" "},{service:"unpublished",locale:"en",terms:"Not visible"},{service:"payment",locale:"en",terms:"Payment"},{service:"payment",locale:"hi",terms:"Hindi payment"}].map(row=>({...row,updatedAt:"v1"})),
  };
}
function stateHarness() {
  let index=0;
  const slots=[];
  return {
    reset(){index=0;},
    react: {
      useState(initial){const i=index++;if(!(i in slots)) slots[i]=typeof initial==="function"?initial():initial;return [slots[i],v=>{slots[i]=typeof v==="function"?v(slots[i]):v}]},
      useRef(initial){const i=index++;return slots[i]??={current:initial}},
      useEffect(){},useCallback:f=>f,
    }
  };
}
test("legal API joins exact mobile service IDs and languages, rejects missing/duplicate terms",async()=>{
  const data=legalFixture(), paths=[];
  const legal=load("./src/api/legal.ts",{"./apiClient":{apiRequest:async path=>{paths.push(path);return data;}}});
  const rows=await legal.fetchLegalServices();
  assert.deepEqual(paths,["/api/website?channel=mobile"]);
  assert.deepEqual(rows.map(r=>r.id),["a","b","c","payment"]);
  assert.equal(legal.applicableTerms(rows,{slug:"safar"},"en").text,data.content[0].terms);
  assert.equal(legal.applicableTerms(rows,{id:"a"},"hi").text,data.content[1].terms);
  for(const [id,locale] of [["a","hinglish"],["unpublished","en"]])
    assert.equal(legal.applicableTerms(rows,{id},locale),undefined);
  for(const content of [data.content.slice(0,4),data.content.map(c=>({...c,termsActive:c.service!=="payment"}))])
    assert.equal(legal.applicableTerms(legal.publishedLegalServices({...data,content}),{id:"a"},"en"),undefined);
  for(const id of ["b","c"]) assert.equal(legal.applicableTerms(rows,{id},"en").paymentText,"Payment");
  const inactive=data.content.map(c=>({...c,termsActive:c.service!=="a"}));
  assert.equal(legal.applicableTerms(legal.publishedLegalServices({...data,content:inactive}),{id:"a"},"en").text,undefined);
  data.content.push({...data.content[4]});
  assert.equal(legal.applicableTerms(await legal.fetchLegalServices(),{id:"a"},"en"),undefined);
  assert.throws(()=>legal.publishedLegalServices({services:[]}),/published terms/);
});
test("terms browser defaults to all, filters service and locale, shows full published text and handles unavailable states",()=>{
  const data=legalFixture();
  const legal=load("./src/api/legal.ts",{"./apiClient":{}});
  const rows=legal.publishedLegalServices(data), hook=stateHarness();
  let resource={data:rows,status:"success",isRefreshing:false,isStale:false,refresh};
  let back=0;
  const {default:Screen}=load("./src/screens/settings/LegalScreen.tsx",{
    react:hook.react,
    "expo-router":{useRouter:()=>({canGoBack:()=>true,back:()=>back++}),useLocalSearchParams:()=>({})},
    "../../api/legal":legal,
    "../../hooks/useRemoteData":{useRemoteData:()=>resource},
    "../../components/services/ServiceCatalogueCards":"Catalogue",
    "../../theme/colors":{colors:{...colors,accent:{yellow:"yellow"}}},
  });
  const render=()=>{hook.reset();return Screen()};
  const labels=tree=>list(tree,"AppText").map(n=>n.props.children);
  const press=label=>find(render(),n=>n.type==="Pressable" && labels(n).includes(label)).props.onPress();
  assert.ok(labels(render()).includes("All Services"));
  assert.deepEqual(list(render(),"Catalogue")[0].props.services.map(s=>s.id),["a","payment"]);
  list(render(),"Catalogue")[0].props.onServicePress(rows[0]);
  assert.ok(labels(render()).includes(data.content[0].terms));
  press("Hindi");
  assert.ok(labels(render()).includes(data.content[1].terms));
  press("Hinglish");
  assert.ok(labels(render()).includes(legal.EMPTY_TERMS));
  find(render(),n=>n.props.label==="All Services").props.onPress();
  press("All Services");press("Review");
  assert.ok(labels(render()).includes(legal.EMPTY_TERMS));
  resource={...resource,status:"loading"};
  assert.ok(find(render(),n=>n.props.accessibilityLabel==="Loading terms"));
  resource={...resource,status:"error"};
  assert.ok(find(render(),n=>n.props.label==="Retry"));
  resource={...resource,status:"success",data:[]};
  assert.ok(labels(render()).includes(legal.EMPTY_TERMS));
  find(render(),n=>n.props.accessibilityLabel==="Back").props.onPress();
  assert.equal(back,1);
});
test("consent starts unchecked, is tied to exact text, blocks stale or missing terms and rechecks before new payment",async()=>{
  const data=legalFixture(), hook=stateHarness();
  const legal=load("./src/api/legal.ts",{"./apiClient":{apiRequest:async()=>data}});
  let resource={data:legal.publishedLegalServices(data),status:"success",isRefreshing:false,isStale:false,refresh};
  const {usePaymentConsent}=load("./src/hooks/usePaymentConsent.ts",{
    react:hook.react,"expo-router":{useFocusEffect(){}},
    "../api/legal":legal,"./useRemoteData":{useRemoteData:()=>resource}
  });
  const render=()=>{hook.reset();return usePaymentConsent({slug:"safar"})};
  let consent=render();assert.equal(consent.checked,false);
  await assert.rejects(consent.requireCurrent(),/accept/);
  consent.toggle();assert.equal(render().checked,true);
  await render().requireCurrent();
  resource={...resource,isStale:true};assert.equal(render().checked,false);
  resource={...resource,isStale:false};
  const serviceTerm=data.content[0].terms;
  data.content[0].terms="";
  resource={...resource,data:legal.publishedLegalServices(data)};
  assert.equal(render().checked,false);
  render().toggle();
  assert.equal((await render().requireCurrent()).serviceVersion,undefined);
  data.content[0].terms=serviceTerm;
  await assert.rejects(render().requireCurrent(),/changed/);
  assert.equal(render().checked,false);
  resource={...resource,data:legal.publishedLegalServices(data)};
  render().toggle();await render().requireCurrent();
  render().selectLocale("hinglish");assert.equal(render().available,false);
  render().toggle();assert.equal(render().checked,false);
  render().selectLocale("hi");assert.equal(render().checked,false);
  render().toggle();await render().requireCurrent();
  data.content[5].terms="Changed payment";await assert.rejects(render().requireCurrent(),/changed/);
  render().toggle();data.content=[];await assert.rejects(render().requireCurrent(),/unavailable/);
});
test("consent checkbox and applicable terms link are real actions without automatic acceptance",()=>{
  const legal=load("./src/api/legal.ts",{"./apiClient":{}});
  let toggles=0;
  const {default:Consent}=load("./src/components/payments/PaymentConsent.tsx",{
    "expo-router":{useRouter:()=>router},"../../api/legal":legal,"../common/AppText":"AppText","../common/AppIcon":"AppIcon","../common/Button":"Button",
    "../../theme/colors":{colors:{...colors,accent:{yellow:"yellow"}}},
  });
  const state={locale:"hi",current:{serviceId:"a",locale:"hi",text:"Test"},available:true,checked:false,toggle:()=>toggles++,refresh,selectLocale(){}};
  const only=Consent({consent:{...state,current:{...state.current,text:undefined}}});
  assert.equal(list(only,"Pressable").filter(n=>n.props.accessibilityRole==="link").length,1);
  assert.equal(find(only,n=>n.props.accessibilityRole==="checkbox").props.disabled,false);
  const view=Consent({consent:state});
  const checkbox=find(view,n=>n.props.accessibilityRole==="checkbox");
  assert.equal(checkbox.props.accessibilityState.checked,false);
  find(view,n=>n.props.accessibilityRole==="link" && n.props.children?.props?.children==="Payment Terms & Conditions").props.onPress();
  assert.deepEqual(calls.pop(),{pathname:"/terms",params:{service:"payment",locale:"hi"}});
  find(view,n=>n.props.accessibilityRole==="link" && n.props.children?.props?.children==="Service Terms & Conditions").props.onPress();
  assert.deepEqual(calls.pop(),{pathname:"/terms",params:{service:"a",locale:"hi"}});
  assert.equal(toggles,0);
  checkbox.props.onPress();assert.equal(toggles,1);
  assert.equal(find(Consent({consent:{...state,available:false,current:undefined}}),n=>n.props.accessibilityRole==="checkbox").props.disabled,true);
});

test("plan checkout and renewal require consent before creating an order, preserve inputs, and allow verification without consent", async()=>{
  for (const kind of ["review","safar"]) {
    const outer=stateHarness(), form=stateHarness();
    const user={id:"driver",name:"Test Driver",phone:"9000000001",email:"test@example.invalid"};
    let checked=false, fresh=true, requests=[];
    const quote={version:"test",requestKey:"synthetic",subtotal:10000,discount:0,wallet:0,gst:0,total:10000};
    const order={keyId:"test",orderId:"order_test",amount:10000,currency:"INR"};
    const service={slug:kind,name:kind,code:kind==="review"?"REVIEW_RATING":"SAFAR_SURAKSHA",purchaseEnabled:true,comingSoon:false,
      reviewPlans:kind==="review"?[{id:"offer",name:"Review",totalAmount:100,validityDays:30}]:[],
      plans:kind==="safar"?[{_id:"safar-id",slug:"offer",name:{en:"Safar"},price:{totalAmount:100},validityDays:30}]:[]};
    let active=outer;
    const react=Object.fromEntries(Object.keys(outer.react).map(k=>[k,(...args)=>active.react[k](...args)]));
    const {default:Screen}=load("./src/screens/home/CheckoutScreen.tsx",{
      react,"react-native":{...native,KeyboardAvoidingView:"KeyboardAvoidingView",Platform:{OS:"android"},TextInput:"TextInput"},
      "expo-router":{useRouter:()=>router},"react-native-safe-area-context":{useSafeAreaInsets:()=>({bottom:0})},
      "../../config/environment":{WEB_BASE_URL:"https://example.invalid"},
      "../../api/apiClient":{ApiError:Error},
      "../../api/checkoutApi":{
        previewPurchase:async(input)=>{requests.push(["preview",input]);return quote;},
        validQuote:()=>true,saveCheckoutContact:async()=>{},
        beginPurchase:async(input,q)=>{requests.push(["order",input]);return {attempt:{input,quote:q,order}};},
        verifyPurchase:async(a,p)=>{requests.push(["verify",p]); if(requests.filter(r=>r[0]==="verify").length===1)throw Error("Timeout");return {reference:"synthetic"};},
      },
      "../../hooks/useSession":{useSession:()=>({status:"authenticated",user})},
      "../../hooks/useServiceDetails":{useServiceDetails:()=>({data:[service],status:"success"})},
      "../../context/WalletContext":{useWallet:()=>({refresh:async()=>{}})},
      "../../constants/loginConstants":{PHONE_PATTERN:/^\d{10}$/},
      "../../utils/localizedText":{pickLocalized:x=>x?.en??""},
      "../../hooks/usePaymentConsent":{usePaymentConsent:()=>({checked,requireCurrent:async()=>{if(!fresh)throw Error("Terms unavailable")}})},
      "../../theme/colors":{colors:{...colors,accent:{yellow:"yellow"}}},
    });
    outer.reset();
    const child=find(Screen({slug:kind,plan:"offer"}),n=>n.type?.name==="PurchaseForm");
    assert.ok(child);
    const render=()=>{active=form;form.reset();return child.type(child.props);};
    const button=label=>find(render(),n=>n.props.label===label)?.props;
    const flush=()=>new Promise(resolve=>setImmediate(resolve));
    list(render(),"TextInput").find(n=>n.props.accessibilityLabel==="Coupon code").props.onChangeText("test");
    button("Review total").onPress(); await flush();
    const payLabel="Pay ₹100.00";
    assert.equal(button(payLabel).disabled,true);
    button(payLabel).onPress(); await flush();
    assert.equal(requests.filter(r=>r[0]==="order").length,0);
    checked=true;fresh=false;
    button(payLabel).onPress();await flush();
    assert.equal(requests.filter(r=>r[0]==="order").length,0);
    fresh=true;
    assert.equal(list(render(),"TextInput").find(n=>n.props.accessibilityLabel==="Coupon code").props.value,"TEST");
    const oldDev=globalThis.__DEV__;globalThis.__DEV__=false;
    try {
      const pay=button(payLabel);pay.onPress();pay.onPress();await flush();
      assert.equal(requests.filter(r=>r[0]==="order").length,1);
      const proof={razorpayPaymentId:"pay_1",razorpayOrderId:order.orderId,razorpaySignature:"synthetic"};
      list(render(),"RazorpayModal")[0].props.onResult({type:"success",proof});await flush();
      checked=false;fresh=false;
      button("Retry payment confirmation").onPress();await flush();
      assert.deepEqual(requests.filter(r=>r[0]==="verify"),[["verify",proof],["verify",proof]]);
      assert.ok(list(render(),"AppText").some(n=>n.props.children==="Purchase confirmed"));
    } finally {globalThis.__DEV__=oldDev}
  }
});

test("Educational Videos reuses the existing route and Back returns to the menu caller",()=>{
  const hook=stateHarness();let back=0;
  const {default:Videos}=load("./src/app/educational-videos.tsx",{
    react:hook.react,"react-native":{...native,FlatList:"FlatList"},
    "expo-router":{useRouter:()=>({canGoBack:()=>true,back:()=>back++})},
    "../api/education":{fetchEducationVideos:()=>{},fetchEducationCategories:()=>{}},
    "../hooks/useRemoteData":{useRemoteData:()=>({data:[],status:"success",isRefreshing:false,refresh})},
    "../theme/colors":{colors:{...colors,accent:{yellow:"yellow"}}},
  });
  hook.reset();
  find(Videos(),n=>n.props.accessibilityLabel==="Back").props.onPress();
  assert.equal(back,1);
});
