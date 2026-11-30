import { computed as e, createBlock as t, createCommentVNode as n, createElementBlock as r, createElementVNode as i, normalizeClass as a, openBlock as o, ref as s, resolveDynamicComponent as c, toDisplayString as l, watch as u, withCtx as d } from "vue";
// src/utils/priceCalculator.js
function f(e) {
	if (e == null || e === "") return null;
	let t = Number(typeof e == "string" ? e.trim().replace(",", ".") : e);
	return !Number.isFinite(t) || t < 0 ? null : Math.round((t + 2 ** -52) * 100) / 100;
}
function p(e, t) {
	let n = f(e);
	return n === null || !Number.isInteger(t) || t < 0 ? 0 : Math.round(n * 100) * t / 100;
}
function m(e) {
	return `${(Number.isFinite(e) ? e : 0).toFixed(2).replace(".", ",")} €`;
}
function h(e, t = null) {
	return t == null || e < t;
}
// \0plugin-vue:export-helper
var g = (e, t) => {
	let n = e.__vccOpts || e;
	for (let [e, r] of t) n[e] = r;
	return n;
}, _ = ["aria-label"], v = { class: "flex items-start justify-between gap-2" }, y = { class: "text-base font-bold text-slate-800" }, b = { class: "text-sm text-slate-500" }, x = {
	"data-testid": "subtotal-display",
	class: "rounded-lg bg-slate-100 px-2.5 py-1 text-sm font-semibold text-slate-800"
}, S = { class: "mt-4 flex items-center justify-between" }, C = ["aria-label"], w = ["disabled", "aria-label"], T = {
	"data-testid": "quantity-display",
	class: "min-w-[2rem] text-center text-lg font-bold text-slate-900",
	"aria-live": "polite"
}, E = ["disabled", "aria-label"], D = {
	key: 0,
	"data-testid": "warning-message",
	role: "alert",
	class: "mt-2.5 rounded-md bg-green-50 px-2.5 py-1 text-xs font-medium text-green-800 border border-green-200"
}, O = /*#__PURE__*/ g({
	__name: "DrinkStepperCard",
	props: {
		productName: {
			type: String,
			required: !0
		},
		unitPrice: {
			type: [Number, String],
			required: !0,
			validator: (e) => f(e) !== null
		},
		maxStock: {
			type: Number,
			default: null
		},
		disabled: {
			type: Boolean,
			default: !1
		}
	},
	emits: ["consumption-changed"],
	setup(t, { expose: c, emit: d }) {
		let g = t, O = d, k = s(0), A = s(""), j = e(() => f(g.unitPrice) ?? 0), M = e(() => p(j.value, k.value)), N = e(() => m(j.value)), P = e(() => m(M.value)), F = e(() => g.disabled || k.value <= 0), I = e(() => g.disabled || !h(k.value, g.maxStock));
		u(() => g.maxStock, (e) => {
			e !== null && k.value > e && (k.value = Math.max(0, e), L());
		});
		function L() {
			O("consumption-changed", {
				productName: g.productName,
				quantity: k.value,
				subtotal: M.value
			});
		}
		function R() {
			g.disabled || (h(k.value, g.maxStock) ? (k.value += 1, A.value = g.maxStock !== null && k.value === g.maxStock ? `Última unidad disponible (${g.maxStock} uds.)` : "", L()) : A.value = `Stock máximo alcanzado (${g.maxStock} uds.)`);
		}
		function z() {
			g.disabled || k.value <= 0 || (--k.value, A.value = "", L());
		}
		function B() {
			let e = k.value !== 0;
			k.value = 0, A.value = "", e && L();
		}
		return c({
			reset: B,
			increment: R,
			decrement: z,
			getQuantity: () => k.value,
			getSubtotal: () => M.value
		}), (e, s) => (o(), r("article", {
			class: a(["drink-card", {
				"drink-card--active": k.value > 0,
				"drink-card--disabled": t.disabled,
				"drink-card--warning": A.value !== ""
			}]),
			"aria-label": `Consumición ${t.productName}, precio ${N.value}`
		}, [
			i("div", v, [i("div", null, [i("h3", y, l(t.productName), 1), i("p", b, l(N.value) + " / ud.", 1)]), i("span", x, l(P.value), 1)]),
			i("div", S, [i("div", {
				class: "flex items-center gap-3",
				role: "group",
				"aria-label": `Cantidad de ${t.productName}`
			}, [
				i("button", {
					type: "button",
					"data-testid": "btn-decrement",
					class: "stepper-btn",
					disabled: F.value,
					"aria-label": `Quitar una unidad de ${t.productName}`,
					onClick: z
				}, " − ", 8, w),
				i("span", T, l(k.value), 1),
				i("button", {
					type: "button",
					"data-testid": "btn-increment",
					class: "stepper-btn stepper-btn--primary",
					disabled: I.value,
					"aria-label": `Añadir una unidad de ${t.productName}`,
					onClick: R
				}, " + ", 8, E)
			], 8, C), k.value > 0 && !t.disabled ? (o(), r("button", {
				key: 0,
				type: "button",
				"data-testid": "btn-reset",
				class: "text-xs font-medium text-slate-500 underline hover:text-rose-600",
				onClick: B
			}, " Limpiar ")) : n("", !0)]),
			A.value ? (o(), r("p", D, l(A.value), 1)) : n("", !0)
		], 10, _));
	}
}, [["__scopeId", "data-v-d5b83d7b"]]), k = /*#__PURE__*/ g({
	__name: "ShiftStatusBadge",
	props: {
		state: {
			type: String,
			default: "LIBRE",
			validator: (e) => [
				"LIBRE",
				"EN_TURNO",
				"DESCANSO"
			].includes(e)
		},
		interactive: {
			type: Boolean,
			default: !1
		}
	},
	emits: ["state-cycle-requested"],
	setup(n, { emit: r }) {
		let s = {
			LIBRE: {
				label: "Libre",
				cssClass: "shift-free",
				dotClass: "bg-emerald-500",
				accessibleText: "Estado del fallero: Libre fuera de turno"
			},
			EN_TURNO: {
				label: "En turno",
				cssClass: "shift-active",
				dotClass: "bg-amber-500",
				accessibleText: "Estado del fallero: En turno activo en barra"
			},
			DESCANSO: {
				label: "Descanso",
				cssClass: "shift-break",
				dotClass: "bg-sky-500",
				accessibleText: "Estado del fallero: En descanso temporal"
			}
		}, u = Object.keys(s), f = n, p = r, m = e(() => s[f.state] ?? s.LIBRE);
		function h() {
			if (!f.interactive) return;
			let e = u.indexOf(f.state), t = u[(e + 1) % u.length];
			p("state-cycle-requested", t);
		}
		return (e, r) => (o(), t(c(n.interactive ? "button" : "span"), {
			type: n.interactive ? "button" : void 0,
			"data-testid": "shift-badge",
			role: "status",
			class: a(["shift-badge", [m.value.cssClass, { "shift-badge--interactive": n.interactive }]]),
			"aria-label": m.value.accessibleText,
			onClick: h
		}, {
			default: d(() => [i("span", {
				class: a(["h-2 w-2 rounded-full", m.value.dotClass]),
				"aria-hidden": "true"
			}, null, 2), i("span", null, l(m.value.label), 1)]),
			_: 1
		}, 8, [
			"type",
			"class",
			"aria-label"
		]));
	}
}, [["__scopeId", "data-v-046e88d0"]]);
export { O as DrinkStepperCard, k as ShiftStatusBadge, p as calculateSubtotal, h as canIncrement, m as formatCurrency, f as parseValidPrice };
