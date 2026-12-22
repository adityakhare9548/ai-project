import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../../context/StoreContext';
import { MagneticButton } from './MagneticButton';

export const CartDrawer: React.FC = () => {
  const {
    cart,
    menu,
    cartDrawerOpen,
    setCartDrawerOpen,
    updateCartQuantity,
    removeFromCart,
    cartSummary,
  } = useStore();
  const navigate = useNavigate();

  return (
    <AnimatePresence>
      {cartDrawerOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setCartDrawerOpen(false)}
            className="fixed inset-0 z-[70] bg-black/65 backdrop-blur-sm"
          />
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 280 }}
            className="fixed top-0 right-0 bottom-0 z-[80] w-full max-w-md glass-strong border-l border-white/10 flex flex-col shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-5 border-b border-white/10">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="w-5 h-5 text-[#FF7138]" />
                <h2 className="font-display font-bold text-lg text-white">Your Tray</h2>
                <span className="px-2 py-0.5 rounded-full bg-[#FF7138]/15 text-[#FF7138] text-xs font-semibold">
                  {cartSummary.count}
                </span>
              </div>
              <button
                onClick={() => setCartDrawerOpen(false)}
                aria-label="Close cart"
                className="w-8 h-8 rounded-lg glass flex items-center justify-center text-slate-300 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Items */}
            <div className="flex-1 overflow-y-auto px-6 py-4 space-y-3">
              {cart.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12">
                  <div className="w-16 h-16 rounded-2xl glass flex items-center justify-center mb-4">
                    <ShoppingBag className="w-7 h-7 text-slate-500" />
                  </div>
                  <p className="font-display font-semibold text-white">Your tray is empty</p>
                  <p className="text-xs text-slate-400 mt-1 mb-5">
                    Add your favourite campus bites to get an instant digital token.
                  </p>
                  <MagneticButton
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setCartDrawerOpen(false);
                      navigate('/menu');
                    }}
                  >
                    Browse Menu
                  </MagneticButton>
                </div>
              ) : (
                cart.map((entry) => {
                  const item = menu.find((m) => m.id === entry.itemId);
                  if (!item) return null;
                  return (
                    <div
                      key={entry.itemId}
                      className="glass rounded-xl p-3 flex items-center gap-3 border border-white/5"
                    >
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-16 h-16 rounded-lg object-cover bg-[#131622] shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="font-medium text-sm text-white truncate">{item.name}</div>
                        <div className="text-xs text-slate-400 mt-0.5">
                          ₹{item.price} × {entry.quantity} ={' '}
                          <span className="text-white font-semibold">
                            ₹{item.price * entry.quantity}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 mt-2">
                          <button
                            onClick={() => updateCartQuantity(item.id, entry.quantity - 1)}
                            className="w-6 h-6 rounded-md bg-white/10 hover:bg-white/20 flex items-center justify-center text-white"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="text-xs font-semibold text-white w-5 text-center">
                            {entry.quantity}
                          </span>
                          <button
                            onClick={() => updateCartQuantity(item.id, entry.quantity + 1)}
                            className="w-6 h-6 rounded-md bg-[#FF7138] hover:brightness-110 flex items-center justify-center text-white"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                      <button
                        onClick={() => removeFromCart(item.id)}
                        aria-label="Remove item"
                        className="p-2 text-slate-500 hover:text-rose-400 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  );
                })
              )}
            </div>

            {/* Footer */}
            {cart.length > 0 && (
              <div className="p-6 border-t border-white/10 bg-[#0A0C14]/90 space-y-3">
                <div className="space-y-1.5 text-xs">
                  <div className="flex justify-between text-slate-400">
                    <span>Subtotal</span>
                    <span className="text-white">₹{cartSummary.subtotal.toFixed(2)}</span>
                  </div>
                  {cartSummary.discount > 0 && (
                    <div className="flex justify-between text-emerald-400">
                      <span>Discount ({cartSummary.appliedPromo?.code})</span>
                      <span>−₹{cartSummary.discount.toFixed(2)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-slate-400">
                    <span>GST (5%)</span>
                    <span className="text-white">₹{cartSummary.gst.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-base font-display font-bold text-white pt-2 border-t border-white/10">
                    <span>Total</span>
                    <span>₹{cartSummary.total.toFixed(2)}</span>
                  </div>
                </div>
                <MagneticButton
                  className="w-full"
                  onClick={() => {
                    setCartDrawerOpen(false);
                    navigate('/cart');
                  }}
                >
                  Proceed to Checkout
                  <ArrowRight className="w-4 h-4" />
                </MagneticButton>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
};
