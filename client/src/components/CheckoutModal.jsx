import React, { useState } from 'react';
import { 
  X, 
  CreditCard, 
  Truck, 
  ShieldCheck, 
  CheckCircle2, 
  ArrowRight, 
  Lock, 
  AlertCircle,
  Building,
  DollarSign
} from 'lucide-react';
import { api } from '../api';

export default function CheckoutModal({
  isOpen,
  onClose,
  items = [],
  appliedCoupon,
  onOrderSuccess
}) {
  const [formData, setFormData] = useState({
    customer_name: 'Alex Johnson',
    customer_email: 'alex.j@example.com',
    customer_phone: '+1 (555) 349-8201',
    street: '452 Ocean Avenue, Suite 12',
    city: 'San Francisco',
    state: 'CA',
    zip: '94107',
    country: 'United States',
    payment_method: 'Credit Card (Visa/Mastercard)',
    card_number: '•••• •••• •••• 4242',
    card_exp: '12/28',
    card_cvv: '•••'
  });

  const [step, setStep] = useState(1); // 1: Shipping, 2: Payment & Review
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  if (!isOpen) return null;

  const subtotal = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const discount = appliedCoupon ? appliedCoupon.discount_amount : 0;
  const taxable = Math.max(0, subtotal - discount);
  const shipping = subtotal > 150 ? 0 : 15.00;
  const tax = Math.round(taxable * 0.08 * 100) / 100;
  const total = Math.round((taxable + shipping + tax) * 100) / 100;

  const handleChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmitOrder = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMessage('');

    try {
      const orderPayload = {
        customer_name: formData.customer_name,
        customer_email: formData.customer_email,
        customer_phone: formData.customer_phone,
        shipping_address: {
          street: formData.street,
          city: formData.city,
          state: formData.state,
          zip: formData.zip,
          country: formData.country
        },
        payment_method: formData.payment_method,
        discount_code: appliedCoupon ? appliedCoupon.code : null,
        items: items.map(item => ({
          product_id: item.id,
          quantity: item.quantity
        }))
      };

      const response = await api.placeOrder(orderPayload);
      if (response.success) {
        onOrderSuccess(response.data);
      } else {
        setErrorMessage(response.error || 'Failed to process order');
      }
    } catch (err) {
      setErrorMessage(err.message || 'Error communicating with checkout server');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in duration-200">
      <div 
        className="relative bg-white rounded-3xl max-w-2xl w-full max-h-[92vh] overflow-y-auto shadow-2xl border border-slate-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-6 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center font-bold text-sm">
              <Lock className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">Secure Order Checkout</h2>
              <span className="text-xs text-slate-500">Live Inventory Reservation & Logistics Link</span>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-200 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Step Indicator */}
        <div className="grid grid-cols-2 border-b border-slate-200 text-center text-xs font-semibold">
          <button
            onClick={() => setStep(1)}
            className={`py-3 flex items-center justify-center gap-2 transition-colors cursor-pointer ${
              step === 1 ? 'border-b-2 border-indigo-600 text-indigo-600 bg-indigo-50/40' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <span className="w-5 h-5 rounded-full bg-indigo-600 text-white flex items-center justify-center text-[11px]">1</span>
            <span>Shipping & Customer Details</span>
          </button>
          <button
            onClick={() => setStep(2)}
            className={`py-3 flex items-center justify-center gap-2 transition-colors cursor-pointer ${
              step === 2 ? 'border-b-2 border-indigo-600 text-indigo-600 bg-indigo-50/40' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <span className="w-5 h-5 rounded-full bg-indigo-600 text-white flex items-center justify-center text-[11px]">2</span>
            <span>Payment & Confirmation</span>
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmitOrder} className="p-6 sm:p-8 space-y-6">
          {errorMessage && (
            <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {step === 1 && (
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Truck className="w-4 h-4 text-indigo-600" />
                Shipping Destination & Contact
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Full Name</label>
                  <input
                    type="text"
                    name="customer_name"
                    required
                    value={formData.customer_name}
                    onChange={handleChange}
                    className="w-full px-3 py-2 bg-slate-50 rounded-xl border border-slate-200 focus:bg-white focus:border-indigo-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Email Address</label>
                  <input
                    type="email"
                    name="customer_email"
                    required
                    value={formData.customer_email}
                    onChange={handleChange}
                    className="w-full px-3 py-2 bg-slate-50 rounded-xl border border-slate-200 focus:bg-white focus:border-indigo-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Phone Number</label>
                  <input
                    type="tel"
                    name="customer_phone"
                    required
                    value={formData.customer_phone}
                    onChange={handleChange}
                    className="w-full px-3 py-2 bg-slate-50 rounded-xl border border-slate-200 focus:bg-white focus:border-indigo-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Country</label>
                  <input
                    type="text"
                    name="country"
                    required
                    value={formData.country}
                    onChange={handleChange}
                    className="w-full px-3 py-2 bg-slate-50 rounded-xl border border-slate-200 focus:bg-white focus:border-indigo-500 outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-slate-600 font-semibold mb-1">Street Address</label>
                  <input
                    type="text"
                    name="street"
                    required
                    value={formData.street}
                    onChange={handleChange}
                    className="w-full px-3 py-2 bg-slate-50 rounded-xl border border-slate-200 focus:bg-white focus:border-indigo-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-slate-600 font-semibold mb-1">City</label>
                  <input
                    type="text"
                    name="city"
                    required
                    value={formData.city}
                    onChange={handleChange}
                    className="w-full px-3 py-2 bg-slate-50 rounded-xl border border-slate-200 focus:bg-white focus:border-indigo-500 outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-slate-600 font-semibold mb-1">State / Prov</label>
                    <input
                      type="text"
                      name="state"
                      required
                      value={formData.state}
                      onChange={handleChange}
                      className="w-full px-3 py-2 bg-slate-50 rounded-xl border border-slate-200 focus:bg-white focus:border-indigo-500 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-600 font-semibold mb-1">Postal Code</label>
                    <input
                      type="text"
                      name="zip"
                      required
                      value={formData.zip}
                      onChange={handleChange}
                      className="w-full px-3 py-2 bg-slate-50 rounded-xl border border-slate-200 focus:bg-white focus:border-indigo-500 outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="pt-4 flex justify-end">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 cursor-pointer shadow-md"
                >
                  <span>Continue to Payment</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6">
              
              {/* Payment Method Selector */}
              <div className="space-y-3">
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <CreditCard className="w-4 h-4 text-indigo-600" />
                  Select Payment Method
                </h3>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {[
                    { id: 'Credit Card (Visa/Mastercard)', label: 'Credit / Debit Card', icon: CreditCard },
                    { id: 'UPI / Instant Bank Pay', label: 'UPI / Instant Pay', icon: DollarSign },
                    { id: 'Cash On Delivery', label: 'Cash on Delivery', icon: Building }
                  ].map((pm) => (
                    <div
                      key={pm.id}
                      onClick={() => setFormData(prev => ({ ...prev, payment_method: pm.id }))}
                      className={`p-3 rounded-xl border cursor-pointer flex flex-col justify-between transition-all ${
                        formData.payment_method === pm.id
                          ? 'border-indigo-600 bg-indigo-50/50 text-indigo-900 shadow-xs'
                          : 'border-slate-200 hover:border-slate-300 text-slate-700'
                      }`}
                    >
                      <pm.icon className={`w-5 h-5 mb-2 ${formData.payment_method === pm.id ? 'text-indigo-600' : 'text-slate-400'}`} />
                      <span className="text-xs font-bold">{pm.label}</span>
                    </div>
                  ))}
                </div>

                {formData.payment_method.includes('Credit Card') && (
                  <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-3 text-xs">
                    <div>
                      <label className="block text-slate-600 font-semibold mb-1">Card Number</label>
                      <input
                        type="text"
                        readOnly
                        value={formData.card_number}
                        className="w-full px-3 py-2 bg-white rounded-xl border border-slate-200 font-mono"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-slate-600 font-semibold mb-1">Expiry Date</label>
                        <input
                          type="text"
                          readOnly
                          value={formData.card_exp}
                          className="w-full px-3 py-2 bg-white rounded-xl border border-slate-200 font-mono"
                        />
                      </div>
                      <div>
                        <label className="block text-slate-600 font-semibold mb-1">CVV</label>
                        <input
                          type="text"
                          readOnly
                          value={formData.card_cvv}
                          className="w-full px-3 py-2 bg-white rounded-xl border border-slate-200 font-mono"
                        />
                      </div>
                    </div>
                    <span className="text-[10px] text-slate-400 block">
                      🔒 Verified sandbox payment processing mode. Zero charge on real cards.
                    </span>
                  </div>
                )}
              </div>

              {/* Order Items Preview */}
              <div className="border-t border-slate-200 pt-4 space-y-2">
                <span className="text-xs font-bold text-slate-700 block">Order Items Review ({items.length})</span>
                <div className="max-h-32 overflow-y-auto space-y-2 pr-1">
                  {items.map((item) => (
                    <div key={item.id} className="flex items-center justify-between text-xs py-1 border-b border-slate-100">
                      <div className="flex items-center gap-2">
                        <img src={item.image_url} alt={item.name} className="w-8 h-8 rounded-md object-cover" />
                        <div>
                          <span className="font-semibold text-slate-800 line-clamp-1">{item.name}</span>
                          <span className="text-[10px] text-slate-400">Qty: {item.quantity}</span>
                        </div>
                      </div>
                      <span className="font-bold text-slate-900">${(item.price * item.quantity).toFixed(2)}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Final Summary Card */}
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-2 text-xs">
                <div className="flex justify-between text-slate-600">
                  <span>Items Subtotal</span>
                  <span>${subtotal.toFixed(2)}</span>
                </div>
                {appliedCoupon && (
                  <div className="flex justify-between text-emerald-600 font-semibold">
                    <span>Coupon ({appliedCoupon.code})</span>
                    <span>-${discount.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between text-slate-600">
                  <span>Shipping Fee</span>
                  <span>{shipping === 0 ? 'FREE' : `$${shipping.toFixed(2)}`}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Sales Tax (8%)</span>
                  <span>${tax.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm font-black text-slate-900 border-t border-slate-200 pt-2">
                  <span>Total Due</span>
                  <span className="text-indigo-600">${total.toFixed(2)}</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="text-xs text-slate-600 hover:text-slate-900 font-semibold cursor-pointer underline"
                >
                  &larr; Back to Shipping
                </button>

                <button
                  type="submit"
                  disabled={loading}
                  className="px-8 py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-lg shadow-indigo-600/30 flex items-center gap-2 cursor-pointer transition-all disabled:opacity-50"
                >
                  <ShieldCheck className="w-4 h-4 text-emerald-300" />
                  <span>{loading ? 'Processing Order & Logistics...' : `Authorize & Pay $${total.toFixed(2)}`}</span>
                </button>
              </div>

            </div>
          )}
        </form>

      </div>
    </div>
  );
}
