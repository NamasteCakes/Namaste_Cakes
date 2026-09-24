import React, { useState } from "react";
import { Award, Gift, Copy, Check, Users, ShieldCheck } from "lucide-react";
import { User } from "../types";

interface LoyaltyReferralBannerProps {
  user?: User | null;
  loyaltyStatus?: {
    orderCount: number;
    nextMilestoneOrder: number;
    ordersRemaining: number;
    milestoneReward: string;
    referralCode: string;
    loyaltyPoints: number;
  } | null;
  onClaimReferral: (code: string) => Promise<boolean>;
}

export const LoyaltyReferralBanner: React.FC<LoyaltyReferralBannerProps> = ({
  user,
  loyaltyStatus,
  onClaimReferral,
}) => {
  const [copied, setCopied] = useState(false);
  const [inputCode, setInputCode] = useState("");
  const [claimMsg, setClaimMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [claiming, setClaiming] = useState(false);

  const orderCount = loyaltyStatus?.orderCount || user?.orderCount || 0;
  const nextMilestone = loyaltyStatus?.nextMilestoneOrder || 4;
  const rewardText = loyaltyStatus?.milestoneReward || "10% OFF + Free Candle Set";
  const refCode = loyaltyStatus?.referralCode || user?.referralCode || `REF-${(user?.name || "GUEST").split(" ")[0].toUpperCase()}10`;

  // Calculate percentage to next milestone
  const progressPercent = Math.min(100, Math.round((orderCount / nextMilestone) * 100));

  const handleCopyCode = () => {
    navigator.clipboard.writeText(refCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleClaim = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputCode.trim()) return;
    setClaiming(true);
    setClaimMsg(null);
    try {
      const success = await onClaimReferral(inputCode.trim());
      if (success) {
        setClaimMsg({ type: "success", text: "🎉 Referral code verified! 10% discount applied to your order." });
        setInputCode("");
      } else {
        setClaimMsg({ type: "error", text: "Invalid referral code. Please check and try again." });
      }
    } catch {
      setClaimMsg({ type: "error", text: "Failed to verify referral code." });
    } finally {
      setClaiming(false);
    }
  };

  return (
    <div className="bg-white border border-amber-200 rounded-2xl shadow-sm p-4 sm:p-6 mb-8">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
        {/* Loyalty Milestones */}
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="p-2 bg-amber-100 text-amber-800 rounded-xl">
              <Award className="w-5 h-5" />
            </span>
            <h3 className="font-bold text-gray-900 text-lg">Sweet Loyalty Rewards</h3>
          </div>
          <p className="text-xs text-gray-600 mb-3">
            Earn rewards on your <strong>4th, 7th, and 10th orders</strong> based on your order history!
          </p>

          <div className="space-y-2">
            <div className="flex justify-between text-xs font-semibold text-gray-700">
              <span>Current Progress: {orderCount} Orders Placed</span>
              <span className="text-amber-700 font-bold">Goal: {nextMilestone}th Order ({rewardText})</span>
            </div>
            {/* Progress Bar */}
            <div className="w-full h-3 bg-gray-100 rounded-full overflow-hidden border border-gray-200">
              <div
                className="h-full bg-gradient-to-r from-amber-400 to-amber-600 transition-all duration-500 rounded-full"
                style={{ width: `${progressPercent}%` }}
              ></div>
            </div>
            <div className="flex justify-between text-[11px] text-gray-500 pt-1">
              <span>4th Order: 10% OFF</span>
              <span>7th Order: 15% OFF</span>
              <span>10th Order: Free 1lb Cake</span>
            </div>
          </div>
        </div>

        {/* Referral System */}
        <div className="bg-amber-50/70 border border-amber-200 rounded-xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <Users className="w-5 h-5 text-amber-700" />
            <h4 className="font-bold text-gray-900 text-sm">Refer a Friend & Earn €5 Each</h4>
          </div>
          <p className="text-xs text-gray-600 mb-3">
            Share your unique referral code. When a friend uses it, both of you get 10% OFF!
          </p>

          <div className="flex items-center gap-2 mb-3">
            <div className="flex-1 bg-white border border-amber-300 rounded-lg px-3 py-1.5 font-mono font-bold text-amber-900 text-center text-sm shadow-inner">
              {refCode}
            </div>
            <button
              onClick={handleCopyCode}
              className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1 transition"
            >
              {copied ? <Check className="w-4 h-4 text-green-200" /> : <Copy className="w-4 h-4" />}
              {copied ? "Copied!" : "Copy"}
            </button>
          </div>

          {/* Claim Box */}
          <form onSubmit={handleClaim} className="flex gap-2">
            <input
              type="text"
              placeholder="Have a friend's code?"
              value={inputCode}
              onChange={(e) => setInputCode(e.target.value)}
              className="flex-1 text-xs px-3 py-1.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:outline-none"
            />
            <button
              type="submit"
              disabled={claiming}
              className="px-3 py-1.5 bg-gray-900 hover:bg-gray-800 text-white rounded-lg text-xs font-medium transition"
            >
              {claiming ? "Verifying..." : "Apply Code"}
            </button>
          </form>

          {claimMsg && (
            <p
              className={`text-xs mt-2 font-medium ${
                claimMsg.type === "success" ? "text-green-700" : "text-rose-600"
              }`}
            >
              {claimMsg.text}
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
