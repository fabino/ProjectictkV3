import React, { useState, useEffect } from 'react';
import { Plus, Search, MoreVertical, Trash2, Edit2, Mail, Phone, User, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../api';
import { Client } from '../types';
import { useDebounce } from '../hooks/useDebounce';

import { useTeamStore } from '../store/teamStore';
import { clsx } from 'clsx';

export default function Clients() {
  const workspaceColor = 'brand';
  const queryClient = useQueryClient();
  const [isNewClientModalOpen, setIsNewClientModalOpen] = useState(false);
  const [newClient, setNewClient] = useState({ name: '', email: '', phone: '', ico: '', dic: '', address: '' });
  const [searchQuery, setSearchQuery] = useState('');
  const [editingClient, setEditingClient] = useState<Client | null>(null);
  const [deletingClientId, setDeletingClientId] = useState<number | null>(null);

  const [loadingIco, setLoadingIco] = useState(false);
  const [errorIco, setErrorIco] = useState<string | null>(null);
  const [successIco, setSuccessIco] = useState(false);

  const currentIco = isNewClientModalOpen ? newClient.ico : editingClient?.ico || '';
  const debouncedIco = useDebounce(currentIco, 800);

  useEffect(() => {
    if (debouncedIco && debouncedIco.trim().length >= 6) {
      fetchCompanyData(debouncedIco.trim());
    } else {
      setSuccessIco(false);
      setErrorIco(null);
    }
  }, [debouncedIco]);

  const fetchCompanyData = async (ico: string) => {
    setLoadingIco(true);
    setErrorIco(null);
    setSuccessIco(false);

    try {
      const company = await api.getCompanyByIco(ico);
      
      const activeName = company.fullNames?.find((n: any) => !n.validTo) || company.fullNames?.[company.fullNames.length - 1];
      const name = activeName?.value || '';

      const activeAddress = company.addresses?.find((a: any) => !a.validTo) || company.addresses?.[company.addresses.length - 1];
      
      let street = '';
      let zip = '';
      let city = '';

      if (activeAddress) {
        street = activeAddress.street || activeAddress.municipality?.value || '';
        let numbers = [];
        if (activeAddress.regNumber && activeAddress.regNumber !== 0) {
          numbers.push(activeAddress.regNumber);
        }
        if (activeAddress.buildingNumber) {
          numbers.push(activeAddress.buildingNumber);
        }
        if (numbers.length > 0) {
          street += ' ' + numbers.join('/');
        }
        
        zip = activeAddress.postalCodes?.[0] || '';
        city = activeAddress.municipality?.value || '';
      }
      
      const fullAddress = [street, zip, city].filter(Boolean).join(', ');
      const dic = company.taxIds?.[0]?.value || '';

      if (isNewClientModalOpen) {
        setNewClient(prev => ({
          ...prev,
          name: name || prev.name,
          address: fullAddress || prev.address,
          dic: dic || prev.dic
        }));
      } else if (editingClient) {
        setEditingClient(prev => prev ? {
          ...prev,
          name: name || prev.name,
          address: fullAddress || prev.address,
          dic: dic || prev.dic
        } : null);
      }
      
      setSuccessIco(true);
    } catch (err: any) {
      setErrorIco(err.message || 'Chyba pri načítaní IČO');
    } finally {
      setLoadingIco(false);
    }
  };

  const { data: clients = [] } = useQuery({ queryKey: ['clients'], queryFn: api.getClients });

  const createClientMutation = useMutation({
    mutationFn: api.createClient,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['clients'] });
      setIsNewClientModalOpen(false);
      setNewClient({ name: '', email: '', phone: '', ico: '', dic: '', address: '' });
    },
  });

  const updateClientMutation = useMutation({
    mutationFn: ({ id, data }: { id: number, data: Partial<Client> }) => api.updateClient(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['clients'] });
      setEditingClient(null);
    },
  });

  const deleteClientMutation = useMutation({
    mutationFn: api.deleteClient,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['clients'] }),
  });

  const filteredClients = clients.filter(c => 
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (c.email && c.email.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className="max-w-6xl mx-auto space-y-4 sm:space-y-8">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        {/* Headings removed for consistency */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full sm:w-auto ml-auto">
          <div className="flex items-center gap-3 bg-white px-4 py-2 rounded-xl border border-gray-200 shadow-sm w-full sm:w-64 lg:w-96">
            <Search className="w-5 h-5 text-gray-400 shrink-0" />
            <input 
              type="text" 
              placeholder="Search clients..." 
              className="flex-1 focus:outline-none text-sm min-w-0"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <button 
            onClick={() => setIsNewClientModalOpen(true)}
            className="flex items-center justify-center gap-2 px-4 py-2 text-sm font-semibold text-white rounded-xl transition-colors shadow-sm bg-brand-500 hover:bg-brand-600 shadow-brand-100"
          >
            <Plus className="w-4 h-4" />
            <span className="whitespace-nowrap">Add Client</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
        {filteredClients.map((client) => (
          <div key={client.id} className="bg-white rounded-2xl border border-gray-200 shadow-sm p-4 sm:p-6 hover:shadow-md transition-shadow group relative">
            <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
              <button className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-50 rounded-lg">
                <MoreVertical className="w-4 h-4" />
              </button>
            </div>
            
            <div className="flex items-center gap-4 mb-6">
              <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-brand-50 text-brand-600">
                <User className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-gray-900">{client.name}</h3>
              </div>
            </div>
            
            <div className="space-y-3">
              {client.email && (
                <div className="flex items-center gap-3 text-sm text-gray-600">
                  <Mail className="w-4 h-4 text-gray-400" />
                  <span>{client.email}</span>
                </div>
              )}
              {client.phone && (
                <div className="flex items-center gap-3 text-sm text-gray-600">
                  <Phone className="w-4 h-4 text-gray-400" />
                  <span>{client.phone}</span>
                </div>
              )}
              {(client.ico || client.dic) && (
                <div className="flex gap-4 text-xs text-gray-500 pt-2">
                  {client.ico && <span>ICO: {client.ico}</span>}
                  {client.dic && <span>DIC: {client.dic}</span>}
                </div>
              )}
              {client.address && (
                <p className="text-xs text-gray-400 italic truncate">{client.address}</p>
              )}
            </div>
            
            <div className="mt-6 pt-6 border-t border-gray-100 flex items-center justify-end gap-2">
              <button 
                onClick={() => setEditingClient(client)}
                className="p-2 text-gray-400 hover:text-brand-600 hover:bg-brand-50 rounded-lg transition-colors"
              >
                <Edit2 className="w-4 h-4" />
              </button>
              <button 
                onClick={() => setDeletingClientId(client.id)}
                className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
        {filteredClients.length === 0 && (
          <div className="col-span-full py-12 text-center bg-white rounded-2xl border border-dashed border-gray-300">
            <p className="text-gray-500">No clients found.</p>
          </div>
        )}
      </div>

      {isNewClientModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6 sm:p-8 overflow-y-auto max-h-[90vh]">
            <h2 className="text-xl sm:text-2xl font-bold mb-6">Add New Client</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Client Name</label>
                <input 
                  type="text" 
                  className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-brand-500"
                  value={newClient.name}
                  onChange={(e) => setNewClient({ ...newClient, name: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Email Address</label>
                <input 
                  type="email" 
                  className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-brand-500"
                  value={newClient.email}
                  onChange={(e) => setNewClient({ ...newClient, email: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Phone Number</label>
                <input 
                  type="tel" 
                  className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-brand-500"
                  value={newClient.phone}
                  onChange={(e) => setNewClient({ ...newClient, phone: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">ICO (Optional)</label>
                  <div className="relative">
                    <input 
                      type="text" 
                      className={clsx(
                        "w-full px-4 py-2 rounded-xl border focus:outline-none focus:ring-2 transition-all",
                        errorIco ? "border-red-300 focus:ring-red-500/20 focus:border-red-500" :
                        successIco ? "border-emerald-300 focus:ring-emerald-500/20 focus:border-emerald-500" :
                        "border-gray-200 focus:ring-brand-500"
                      )}
                      value={newClient.ico}
                      onChange={(e) => setNewClient({ ...newClient, ico: e.target.value })}
                    />
                    <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center">
                      {loadingIco && <Loader2 className="w-4 h-4 text-brand-500 animate-spin" />}
                      {!loadingIco && successIco && <CheckCircle2 className="w-4 h-4 text-emerald-500" />}
                      {!loadingIco && errorIco && <AlertCircle className="w-4 h-4 text-red-500" />}
                    </div>
                  </div>
                  {errorIco && <p className="text-xs text-red-500 mt-1">{errorIco}</p>}
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">DIC (Optional)</label>
                  <input 
                    type="text" 
                    className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-brand-500"
                    value={newClient.dic}
                    onChange={(e) => setNewClient({ ...newClient, dic: e.target.value })}
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Company Address (Optional)</label>
                <textarea 
                  className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-brand-500"
                  rows={2}
                  value={newClient.address}
                  onChange={(e) => setNewClient({ ...newClient, address: e.target.value })}
                />
              </div>
            </div>
            <div className="mt-8 flex gap-3">
              <button 
                onClick={() => setIsNewClientModalOpen(false)}
                className="flex-1 px-4 py-2 text-sm font-semibold text-gray-700 bg-gray-100 rounded-xl hover:bg-gray-200 transition-colors"
              >
                Cancel
              </button>
              <button 
                onClick={() => createClientMutation.mutate(newClient)}
                className="flex-1 px-4 py-2 text-sm font-semibold text-white bg-brand-500 rounded-xl hover:bg-brand-600 transition-colors"
              >
                Add Client
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Edit Client Modal */}
      {editingClient && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6 sm:p-8 overflow-y-auto max-h-[90vh]">
            <h2 className="text-xl sm:text-2xl font-bold mb-6">Edit Client</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Client Name</label>
                <input 
                  type="text" 
                  className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-brand-500"
                  value={editingClient.name}
                  onChange={(e) => setEditingClient({ ...editingClient, name: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Email</label>
                  <input 
                    type="email" 
                    className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-brand-500"
                    value={editingClient.email || ''}
                    onChange={(e) => setEditingClient({ ...editingClient, email: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Phone</label>
                  <input 
                    type="tel" 
                    className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-brand-500"
                    value={editingClient.phone || ''}
                    onChange={(e) => setEditingClient({ ...editingClient, phone: e.target.value })}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">ICO</label>
                  <div className="relative">
                    <input 
                      type="text" 
                      className={clsx(
                        "w-full px-4 py-2 rounded-xl border focus:outline-none focus:ring-2 transition-all",
                        errorIco ? "border-red-300 focus:ring-red-500/20 focus:border-red-500" :
                        successIco ? "border-emerald-300 focus:ring-emerald-500/20 focus:border-emerald-500" :
                        "border-gray-200 focus:ring-brand-500"
                      )}
                      value={editingClient.ico || ''}
                      onChange={(e) => setEditingClient({ ...editingClient, ico: e.target.value })}
                    />
                    <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center">
                      {loadingIco && <Loader2 className="w-4 h-4 text-brand-500 animate-spin" />}
                      {!loadingIco && successIco && <CheckCircle2 className="w-4 h-4 text-emerald-500" />}
                      {!loadingIco && errorIco && <AlertCircle className="w-4 h-4 text-red-500" />}
                    </div>
                  </div>
                  {errorIco && <p className="text-xs text-red-500 mt-1">{errorIco}</p>}
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">DIC</label>
                  <input 
                    type="text" 
                    className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-brand-500"
                    value={editingClient.dic || ''}
                    onChange={(e) => setEditingClient({ ...editingClient, dic: e.target.value })}
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Address</label>
                <textarea 
                  className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-brand-500"
                  rows={2}
                  value={editingClient.address || ''}
                  onChange={(e) => setEditingClient({ ...editingClient, address: e.target.value })}
                />
              </div>
            </div>
            <div className="mt-8 flex gap-3">
              <button 
                onClick={() => setEditingClient(null)}
                className="flex-1 px-4 py-2 text-sm font-semibold text-gray-700 bg-gray-100 rounded-xl hover:bg-gray-200 transition-colors"
              >
                Cancel
              </button>
              <button 
                onClick={() => updateClientMutation.mutate({ id: editingClient.id, data: editingClient })}
                className="flex-1 px-4 py-2 text-sm font-semibold text-white bg-brand-500 rounded-xl hover:bg-brand-600 transition-colors"
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Delete Confirmation Modal */}
      {deletingClientId && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-[60] p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm p-8 text-center">
            <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center text-red-500 mx-auto mb-4">
              <Trash2 className="w-8 h-8" />
            </div>
            <h2 className="text-xl font-bold text-gray-900 mb-2">Delete Client?</h2>
            <p className="text-gray-500 mb-8">Are you sure you want to delete this client? This will also delete all associated projects and time entries. This action cannot be undone.</p>
            <div className="flex gap-3">
              <button 
                onClick={() => setDeletingClientId(null)}
                className="flex-1 px-4 py-2 text-sm font-semibold text-gray-700 bg-gray-100 rounded-xl hover:bg-gray-200 transition-colors"
              >
                Cancel
              </button>
              <button 
                onClick={() => {
                  deleteClientMutation.mutate(deletingClientId);
                  setDeletingClientId(null);
                }}
                className="flex-1 px-4 py-2 text-sm font-semibold text-white bg-red-500 rounded-xl hover:bg-red-600 transition-colors"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
