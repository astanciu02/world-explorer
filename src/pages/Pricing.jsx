import React, { useContext, useState } from "react";
import { SubscriptionContext } from "../store/Subscription/context";
import { LanguageContext } from "../store/Language/context.js";
import { SUBSCRIPTION_PLANS } from "../store/Subscription/config";
import { Check, X, Shield, Lock, CreditCard, Loader2 } from "lucide-react";
import "../styles/pricing.css";

export function Pricing() {
  const { activePlanId, todayQueriesCount, maxQueriesCount, upgradePlan } = useContext(SubscriptionContext);
  const { t } = useContext(LanguageContext);

  const [checkoutPlanId, setCheckoutPlanId] = useState(null);
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvv, setCardCvv] = useState("");
  const [cardName, setCardName] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState(false);

  const openCheckout = (planId) => {
    setCheckoutPlanId(planId);
    setCardNumber("");
    setCardExpiry("");
    setCardCvv("");
    setCardName("");
    setPaymentSuccess(false);
  };

  const closeCheckout = () => {
    if (!isProcessing) {
      setCheckoutPlanId(null);
    }
  };

  const handleCheckoutSubmit = (e) => {
    e.preventDefault();
    if (isProcessing) return;

    setIsProcessing(true);

    // Simulate API Payment Delay
    setTimeout(() => {
      upgradePlan(checkoutPlanId);
      setIsProcessing(false);
      setPaymentSuccess(true);

      // Close modal after success animation
      setTimeout(() => {
        setCheckoutPlanId(null);
        setPaymentSuccess(false);
      }, 1500);
    }, 1800);
  };

  const selectedPlan = SUBSCRIPTION_PLANS[checkoutPlanId];

  return (
    <main className="pricing-page page-transition">
      <div className="pricing-page__header">
        <h1 className="pricing-page__title">{t("pricingTitle")}</h1>
        <p className="pricing-page__subtitle">
          {t("pricingSubtitle")}
        </p>
      </div>

      {/* Dashboard showing current plan status */}
      <div className="current-plan-dashboard">
        <div className="current-plan-dashboard__info">
          <div className="current-plan-dashboard__title">{t("pricingCurrentPlanLabel")}</div>
          <div className="current-plan-dashboard__name">
            {t(SUBSCRIPTION_PLANS[activePlanId]?.labelKey) || "Free"}
          </div>
          <div className="current-plan-dashboard__queries">
            {t("pricingUsageToday")} <strong>{todayQueriesCount}</strong> {t("pricingUsageFrom")}{" "}
            <strong>{maxQueriesCount === Infinity ? t("pricingUnlimited") : maxQueriesCount}</strong> {t("pricingUsageQueries")}
          </div>
        </div>
        <div style={{ fontSize: "2.5rem" }}>
          {activePlanId === "FREE" && "🆓"}
          {activePlanId === "BRONZE" && "🥉"}
          {activePlanId === "SILVER" && "🥈"}
          {activePlanId === "GOLD" && "🥇"}
          {activePlanId === "PLATINUM" && "👑"}
        </div>
      </div>

      {/* 5-tier pricing grid */}
      <div className="pricing-grid">
        {Object.values(SUBSCRIPTION_PLANS).map((plan) => {
          const isActive = plan.id === activePlanId;
          const isFree = plan.id === "FREE";
          const isGold = plan.id === "GOLD";
          const isPlatinum = plan.id === "PLATINUM";

          return (
            <div
              key={plan.id}
              className={`pricing-card ${isActive ? "pricing-card--active" : ""} ${
                isGold ? "pricing-card--popular" : ""
              }`}
            >
              {isGold && <div className="pricing-card__badge">{t("pricingMostPopular")}</div>}
              {isPlatinum && <div className="pricing-card__badge" style={{ background: "linear-gradient(135deg, #1e1e1e 0%, #4a5568 100%)" }}>{t("pricingExclusive")}</div>}

              <div className="pricing-card__header">
                <div className="pricing-card__name">{t(plan.labelKey)}</div>
                <div className="pricing-card__price-wrap">
                  <span className="pricing-card__price">{t(plan.priceKey)}</span>
                </div>
              </div>

              <ul className="pricing-card__features">
                {plan.featureKeys?.map((featureKey, i) => (
                  <li key={i} className="pricing-card__feature-item">
                    <Check size={14} className="pricing-card__feature-icon" />
                    <span>{t(featureKey)}</span>
                  </li>
                ))}
              </ul>

              {isActive ? (
                <button className="pricing-card__btn pricing-card__btn--active" disabled>
                  {t("pricingCurrentPlanBtn")}
                </button>
              ) : isFree ? (
                <button
                  className="pricing-card__btn"
                  onClick={() => upgradePlan("FREE")}
                >
                  {t("pricingDowngradeBtn")}
                </button>
              ) : (
                <button
                  className={`pricing-card__btn ${
                    isGold || isPlatinum ? "pricing-card__btn--premium" : "pricing-card__btn--upgrade"
                  }`}
                  onClick={() => openCheckout(plan.id)}
                >
                  {t("pricingUpgradeBtn")} {plan.name}
                </button>
              )}
            </div>
          );
        })}
      </div>

      {/* Mock Checkout Modal */}
      {checkoutPlanId && selectedPlan && (
        <div className="checkout-overlay" onClick={closeCheckout}>
          <div className="checkout-modal" onClick={(e) => e.stopPropagation()}>
            <button className="checkout-modal__close" onClick={closeCheckout}>
              <X size={24} />
            </button>

            <div className="checkout-modal__header">
              <h2 className="checkout-modal__title">{t("checkoutTitle")}</h2>
              <p className="checkout-modal__subtitle">
                {t("checkoutSubtitle")}
              </p>
            </div>

            {paymentSuccess ? (
              <div style={{ textAlign: "center", padding: "40px 0" }}>
                <span style={{ fontSize: "4rem" }}>🎉</span>
                <h3 style={{ marginTop: 16, fontWeight: 700, color: "var(--color-success)" }}>{t("checkoutSuccess")}</h3>
                <p className="text-muted" style={{ marginTop: 8 }}>{t("checkoutSuccessMsg")} {selectedPlan.name}.</p>
              </div>
            ) : (
              <form className="checkout-form" onSubmit={handleCheckoutSubmit}>
                <div className="checkout-details">
                  <div className="checkout-details__row">
                    <span className="text-muted">{t("checkoutSelectedPlan")}</span>
                    <strong style={{ color: "var(--color-text)" }}>{selectedPlan.name}</strong>
                  </div>
                  <div className="checkout-details__row">
                    <span className="text-muted">{t("checkoutPrice")}</span>
                    <strong style={{ color: "var(--color-text)" }}>{t(selectedPlan.priceKey)}</strong>
                  </div>
                  <div className="checkout-details__row">
                    <span>{t("checkoutTotal")}</span>
                    <span>{t(selectedPlan.priceKey)}</span>
                  </div>
                </div>

                <div className="checkout-form__group">
                  <label className="checkout-form__label">{t("checkoutCardName")}</label>
                  <div className="checkout-form__input-wrap">
                    <input
                      type="text"
                      className="checkout-form__input"
                      placeholder="ANDREI POPESCU"
                      required
                      value={cardName}
                      onChange={(e) => setCardName(e.target.value.toUpperCase())}
                      disabled={isProcessing}
                    />
                  </div>
                </div>

                <div className="checkout-form__group">
                  <label className="checkout-form__label">{t("checkoutCardNumber")}</label>
                  <div className="checkout-form__input-wrap">
                    <input
                      type="text"
                      maxLength="19"
                      className="checkout-form__input"
                      placeholder="4111 2222 3333 4444"
                      required
                      value={cardNumber}
                      onChange={(e) => {
                        let val = e.target.value.replace(/\D/g, "");
                        let formatted = val.match(/.{1,4}/g)?.join(" ") || val;
                        setCardNumber(formatted);
                      }}
                      disabled={isProcessing}
                    />
                    <CreditCard size={18} style={{ position: "absolute", right: 14, color: "var(--color-text-muted)" }} />
                  </div>
                </div>

                <div className="checkout-form__row-grid">
                  <div className="checkout-form__group">
                    <label className="checkout-form__label">{t("checkoutExpiry")}</label>
                    <input
                      type="text"
                      maxLength="5"
                      className="checkout-form__input"
                      placeholder="12/28"
                      required
                      value={cardExpiry}
                      onChange={(e) => {
                        let val = e.target.value.replace(/\D/g, "");
                        if (val.length >= 2) {
                          val = val.slice(0, 2) + "/" + val.slice(2, 4);
                        }
                        setCardExpiry(val);
                      }}
                      disabled={isProcessing}
                    />
                  </div>

                  <div className="checkout-form__group">
                    <label className="checkout-form__label">{t("checkoutCvv")}</label>
                    <input
                      type="password"
                      maxLength="3"
                      className="checkout-form__input"
                      placeholder="***"
                      required
                      value={cardCvv}
                      onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, ""))}
                      disabled={isProcessing}
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="checkout-form__btn"
                  disabled={isProcessing}
                >
                  {isProcessing ? (
                    <>
                      <Loader2 className="spinning" size={18} />
                      {t("checkoutProcessing")}
                    </>
                  ) : (
                    <>
                      <Shield size={18} />
                      {t("checkoutPay")}
                    </>
                  )}
                </button>

                <div className="checkout-modal__disclaimer">
                  <Lock size={12} />
                  <span>{t("checkoutDisclaimer")}</span>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </main>
  );
}

export default Pricing;
