import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { LogOut, UserPlus, Users, ShieldCheck, Eye, EyeOff, Trash2, Stethoscope, Dumbbell, UserCog } from 'lucide-react';
import { toast } from '@/components/ui/use-toast';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";


const AdminDashboard = ({ user, onLogout, addNutritionist, addPersonal, addAdmin, userAccounts, deleteUserAccount, logoUrl }) => {
  const [nutriFormData, setNutriFormData] = useState({ name: '', email: '', password: '' });
  const [personalFormData, setPersonalFormData] = useState({ name: '', email: '', password: '' });
  const [adminFormData, setAdminFormData] = useState({ name: '', email: '', password: '' });
  const [showNutriPassword, setShowNutriPassword] = useState(false);
  const [showPersonalPassword, setShowPersonalPassword] = useState(false);
  const [showAdminPassword, setShowAdminPassword] = useState(false);
  const [activeTab, setActiveTab] = useState('manage-professionals');

  const handleFormSubmit = async (e, formData, setFormData, addFunction, type) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.password) {
      toast({
        title: `Erro de Validação (${type})`,
        description: "Todos os campos são obrigatórios.",
        variant: "destructive"
      });
      return;
    }
    const success = await addFunction(formData);
    if (success) {
      setFormData({ name: '', email: '', password: '' });
    }
  };

  const handleNutriSubmit = (e) => handleFormSubmit(e, nutriFormData, setNutriFormData, addNutritionist, 'Nutricionista');
  const handlePersonalSubmit = (e) => handleFormSubmit(e, personalFormData, setPersonalFormData, addPersonal, 'Personal');
  const handleAdminSubmit = (e) => handleFormSubmit(e, adminFormData, setAdminFormData, addAdmin, 'Admin');


  const handleInputChange = (field, value, setFormData) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleDeleteUser = async (userId) => {
    await deleteUserAccount(userId);
  };

  const nutritionists = userAccounts.filter(acc => acc.type === 'nutritionist');
  const personals = userAccounts.filter(acc => acc.type === 'personal');
  const patients = userAccounts.filter(acc => acc.type === 'patient');
  const admins = userAccounts.filter(acc => acc.type === 'admin');


  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 text-white">
      <header className="bg-white/5 shadow-sm border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              {logoUrl && <img src={logoUrl} alt="ProCuida Logo" className="h-8 w-auto" />}
              <span className="text-xl font-bold text-gradient-purple">ProCuida Admin</span>
            </div>
            
            <div className="flex items-center space-x-4">
              <Avatar>
                <AvatarImage src={user.avatar} alt={user.name} />
                <AvatarFallback>{user.name.split(' ').map(n => n[0]).join('')}</AvatarFallback>
              </Avatar>
              <div className="hidden md:block">
                <p className="text-sm font-medium text-gray-100">{user.name}</p>
                <p className="text-xs text-gray-400 capitalize">{user.type}</p>
              </div>
              <Button variant="ghost" size="sm" onClick={onLogout} className="text-gray-300 hover:text-white hover:bg-white/10">
                <LogOut className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
            <TabsList className="grid w-full max-w-2xl grid-cols-2 md:grid-cols-3 bg-white/10 p-1 rounded-lg">
              <TabsTrigger value="manage-professionals" className="data-[state=active]:bg-purple-600 data-[state=active]:text-white text-gray-300">
                <UserPlus className="w-4 h-4 mr-2" /> Gerenciar Profissionais
              </TabsTrigger>
              <TabsTrigger value="manage-patients" className="data-[state=active]:bg-purple-600 data-[state=active]:text-white text-gray-300">
                <Users className="w-4 h-4 mr-2" /> Gerenciar Pacientes
              </TabsTrigger>
              <TabsTrigger value="manage-admins" className="data-[state=active]:bg-purple-600 data-[state=active]:text-white text-gray-300">
                <UserCog className="w-4 h-4 mr-2" /> Gerenciar Admins
              </TabsTrigger>
            </TabsList>

            <TabsContent value="manage-professionals">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }}>
                  <Card className="bg-white/5 border-white/10">
                    <CardHeader>
                      <CardTitle className="text-xl text-purple-400 flex items-center"><Stethoscope className="mr-2 h-5 w-5 text-green-400"/>Registrar Nutricionista</CardTitle>
                      <CardDescription className="text-gray-400">Crie uma nova conta para um nutricionista.</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <form onSubmit={handleNutriSubmit} className="space-y-4">
                        <div className="space-y-1">
                          <Label htmlFor="nutriName" className="text-gray-300">Nome Completo</Label>
                          <Input id="nutriName" placeholder="Dr. Nome Sobrenome" value={nutriFormData.name} onChange={(e) => handleInputChange('name', e.target.value, setNutriFormData)} className="bg-white/10 border-white/20 text-white placeholder:text-gray-500" />
                        </div>
                        <div className="space-y-1">
                          <Label htmlFor="nutriEmail" className="text-gray-300">Email</Label>
                          <Input id="nutriEmail" type="email" placeholder="email@exemplo.com" value={nutriFormData.email} onChange={(e) => handleInputChange('email', e.target.value, setNutriFormData)} className="bg-white/10 border-white/20 text-white placeholder:text-gray-500" />
                        </div>
                        <div className="space-y-1 relative">
                          <Label htmlFor="nutriPassword" className="text-gray-300">Senha</Label>
                          <Input id="nutriPassword" type={showNutriPassword ? "text" : "password"} placeholder="••••••••" value={nutriFormData.password} onChange={(e) => handleInputChange('password', e.target.value, setNutriFormData)} className="bg-white/10 border-white/20 text-white placeholder:text-gray-500" />
                           <Button type="button" variant="ghost" size="sm" className="absolute right-1 top-6 h-7 w-7 text-gray-400 hover:text-white" onClick={() => setShowNutriPassword(!showNutriPassword)}>
                            {showNutriPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                          </Button>
                        </div>
                        <Button type="submit" className="w-full bg-green-600 hover:bg-green-700 text-white">
                          <UserPlus className="w-4 h-4 mr-2" /> Registrar Nutricionista
                        </Button>
                      </form>
                    </CardContent>
                  </Card>
                </motion.div>

                <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }}>
                   <Card className="bg-white/5 border-white/10">
                    <CardHeader>
                      <CardTitle className="text-xl text-purple-400 flex items-center"><Dumbbell className="mr-2 h-5 w-5 text-blue-400"/>Registrar Personal Trainer</CardTitle>
                      <CardDescription className="text-gray-400">Crie uma nova conta para um personal trainer.</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <form onSubmit={handlePersonalSubmit} className="space-y-4">
                        <div className="space-y-1">
                          <Label htmlFor="personalName" className="text-gray-300">Nome Completo</Label>
                          <Input id="personalName" placeholder="Prof. Nome Sobrenome" value={personalFormData.name} onChange={(e) => handleInputChange('name', e.target.value, setPersonalFormData)} className="bg-white/10 border-white/20 text-white placeholder:text-gray-500" />
                        </div>
                        <div className="space-y-1">
                          <Label htmlFor="personalEmail" className="text-gray-300">Email</Label>
                          <Input id="personalEmail" type="email" placeholder="email@exemplo.com" value={personalFormData.email} onChange={(e) => handleInputChange('email', e.target.value, setPersonalFormData)} className="bg-white/10 border-white/20 text-white placeholder:text-gray-500" />
                        </div>
                        <div className="space-y-1 relative">
                          <Label htmlFor="personalPassword" className="text-gray-300">Senha</Label>
                          <Input id="personalPassword" type={showPersonalPassword ? "text" : "password"} placeholder="••••••••" value={personalFormData.password} onChange={(e) => handleInputChange('password', e.target.value, setPersonalFormData)} className="bg-white/10 border-white/20 text-white placeholder:text-gray-500" />
                           <Button type="button" variant="ghost" size="sm" className="absolute right-1 top-6 h-7 w-7 text-gray-400 hover:text-white" onClick={() => setShowPersonalPassword(!showPersonalPassword)}>
                            {showPersonalPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                          </Button>
                        </div>
                        <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white">
                          <UserPlus className="w-4 h-4 mr-2" /> Registrar Personal
                        </Button>
                      </form>
                    </CardContent>
                  </Card>
                </motion.div>

                <motion.div className="lg:col-span-2 mt-8" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
                  <Card className="bg-white/5 border-white/10">
                    <CardHeader>
                      <CardTitle className="text-xl text-purple-400">Profissionais Cadastrados</CardTitle>
                      <CardDescription className="text-gray-400">Lista de todos os profissionais no sistema.</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="mb-4">
                        <h3 className="text-lg font-semibold text-green-400 mb-2">Nutricionistas ({nutritionists.length})</h3>
                         {nutritionists.length > 0 ? (
                          <ul className="space-y-3 max-h-60 overflow-y-auto pr-2">
                            {nutritionists.map(nutri => (
                              <li key={nutri.id} className="flex items-center justify-between p-3 bg-white/5 rounded-md hover:bg-white/10 transition-colors">
                                <div className="flex items-center space-x-3">
                                  <Avatar className="h-9 w-9"><AvatarImage src={nutri.avatar} /><AvatarFallback>{nutri.name.split(' ').map(n=>n[0]).join('')}</AvatarFallback></Avatar>
                                  <div><p className="font-medium text-sm text-gray-200">{nutri.name}</p><p className="text-xs text-gray-400">{nutri.email}</p></div>
                                </div>
                                <AlertDialog>
                                  <AlertDialogTrigger asChild><Button variant="ghost" size="sm" className="text-red-400 hover:text-red-300 hover:bg-red-500/20"><Trash2 className="w-4 h-4" /></Button></AlertDialogTrigger>
                                  <AlertDialogContent className="bg-slate-800 text-white border-slate-700">
                                    <AlertDialogHeader><AlertDialogTitle>Confirmar Exclusão</AlertDialogTitle><AlertDialogDescription className="text-slate-400">Tem certeza que deseja excluir a conta de {nutri.name}? Esta ação não pode ser desfeita.</AlertDialogDescription></AlertDialogHeader>
                                    <AlertDialogFooter><AlertDialogCancel className="bg-slate-700 hover:bg-slate-600 border-slate-600">Cancelar</AlertDialogCancel><AlertDialogAction onClick={() => handleDeleteUser(nutri.id)} className="bg-red-600 hover:bg-red-700">Excluir</AlertDialogAction></AlertDialogFooter>
                                  </AlertDialogContent>
                                </AlertDialog>
                              </li>
                            ))}
                          </ul>
                        ) : (<p className="text-center text-gray-400 py-4">Nenhum nutricionista cadastrado.</p>)}
                      </div>
                       <div>
                        <h3 className="text-lg font-semibold text-blue-400 mb-2">Personals ({personals.length})</h3>
                         {personals.length > 0 ? (
                          <ul className="space-y-3 max-h-60 overflow-y-auto pr-2">
                            {personals.map(perso => (
                              <li key={perso.id} className="flex items-center justify-between p-3 bg-white/5 rounded-md hover:bg-white/10 transition-colors">
                                <div className="flex items-center space-x-3">
                                  <Avatar className="h-9 w-9"><AvatarImage src={perso.avatar} /><AvatarFallback>{perso.name.split(' ').map(n=>n[0]).join('')}</AvatarFallback></Avatar>
                                  <div><p className="font-medium text-sm text-gray-200">{perso.name}</p><p className="text-xs text-gray-400">{perso.email}</p></div>
                                </div>
                                 <AlertDialog>
                                  <AlertDialogTrigger asChild><Button variant="ghost" size="sm" className="text-red-400 hover:text-red-300 hover:bg-red-500/20"><Trash2 className="w-4 h-4" /></Button></AlertDialogTrigger>
                                  <AlertDialogContent className="bg-slate-800 text-white border-slate-700">
                                    <AlertDialogHeader><AlertDialogTitle>Confirmar Exclusão</AlertDialogTitle><AlertDialogDescription className="text-slate-400">Tem certeza que deseja excluir a conta de {perso.name}? Esta ação não pode ser desfeita.</AlertDialogDescription></AlertDialogHeader>
                                    <AlertDialogFooter><AlertDialogCancel className="bg-slate-700 hover:bg-slate-600 border-slate-600">Cancelar</AlertDialogCancel><AlertDialogAction onClick={() => handleDeleteUser(perso.id)} className="bg-red-600 hover:bg-red-700">Excluir</AlertDialogAction></AlertDialogFooter>
                                  </AlertDialogContent>
                                </AlertDialog>
                              </li>
                            ))}
                          </ul>
                        ) : (<p className="text-center text-gray-400 py-4">Nenhum personal trainer cadastrado.</p>)}
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              </div>
            </TabsContent>

            <TabsContent value="manage-patients">
               <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
                  <Card className="bg-white/5 border-white/10">
                    <CardHeader>
                      <CardTitle className="text-xl text-purple-400">Pacientes/Alunos Cadastrados ({patients.length})</CardTitle>
                      <CardDescription className="text-gray-400">Lista de todos os pacientes/alunos no sistema.</CardDescription>
                    </CardHeader>
                    <CardContent>
                      {patients.length > 0 ? (
                        <ul className="space-y-3 max-h-[70vh] overflow-y-auto pr-2">
                          {patients.map(patient => (
                            <li key={patient.id} className="flex items-center justify-between p-3 bg-white/5 rounded-md hover:bg-white/10 transition-colors">
                              <div className="flex items-center space-x-3">
                                <Avatar className="h-9 w-9">
                                  <AvatarImage src={patient.avatar} />
                                  <AvatarFallback>{patient.name.split(' ').map(n=>n[0]).join('')}</AvatarFallback>
                                </Avatar>
                                <div>
                                  <p className="font-medium text-sm text-gray-200">{patient.name}</p>
                                  <p className="text-xs text-gray-400">{patient.email || 'Email não cadastrado'}</p>
                                   <div className="text-xs text-gray-500 mt-1">
                                    {patient.nutritionist_id && <span className="mr-2">Nutri: {userAccounts.find(u => u.id === patient.nutritionist_id)?.name || 'N/A'}</span>}
                                    {patient.personal_id && <span>Personal: {userAccounts.find(u => u.id === patient.personal_id)?.name || 'N/A'}</span>}
                                  </div>
                                </div>
                              </div>
                              <AlertDialog>
                                <AlertDialogTrigger asChild>
                                  <Button variant="ghost" size="sm" className="text-red-400 hover:text-red-300 hover:bg-red-500/20">
                                    <Trash2 className="w-4 h-4" />
                                  </Button>
                                </AlertDialogTrigger>
                                <AlertDialogContent className="bg-slate-800 text-white border-slate-700">
                                  <AlertDialogHeader>
                                    <AlertDialogTitle>Confirmar Exclusão</AlertDialogTitle>
                                    <AlertDialogDescription className="text-slate-400">
                                      Tem certeza que deseja excluir a conta de {patient.name}? Esta ação não pode ser desfeita.
                                    </AlertDialogDescription>
                                  </AlertDialogHeader>
                                  <AlertDialogFooter>
                                    <AlertDialogCancel className="bg-slate-700 hover:bg-slate-600 border-slate-600">Cancelar</AlertDialogCancel>
                                    <AlertDialogAction onClick={() => handleDeleteUser(patient.id)} className="bg-red-600 hover:bg-red-700">Excluir</AlertDialogAction>
                                  </AlertDialogFooter>
                                </AlertDialogContent>
                              </AlertDialog>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p className="text-center text-gray-400 py-4">Nenhum paciente/aluno cadastrado.</p>
                      )}
                    </CardContent>
                  </Card>
               </motion.div>
            </TabsContent>
            <TabsContent value="manage-admins">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                 <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }}>
                  <Card className="bg-white/5 border-white/10">
                    <CardHeader>
                      <CardTitle className="text-xl text-purple-400 flex items-center"><UserCog className="mr-2 h-5 w-5 text-yellow-400"/>Registrar Novo Administrador</CardTitle>
                      <CardDescription className="text-gray-400">Crie uma nova conta de administrador.</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <form onSubmit={handleAdminSubmit} className="space-y-4">
                        <div className="space-y-1">
                          <Label htmlFor="adminName" className="text-gray-300">Nome Completo</Label>
                          <Input id="adminName" placeholder="Nome do Admin" value={adminFormData.name} onChange={(e) => handleInputChange('name', e.target.value, setAdminFormData)} className="bg-white/10 border-white/20 text-white placeholder:text-gray-500" />
                        </div>
                        <div className="space-y-1">
                          <Label htmlFor="adminEmail" className="text-gray-300">Email</Label>
                          <Input id="adminEmail" type="email" placeholder="admin@exemplo.com" value={adminFormData.email} onChange={(e) => handleInputChange('email', e.target.value, setAdminFormData)} className="bg-white/10 border-white/20 text-white placeholder:text-gray-500" />
                        </div>
                        <div className="space-y-1 relative">
                          <Label htmlFor="adminPassword" className="text-gray-300">Senha</Label>
                          <Input id="adminPassword" type={showAdminPassword ? "text" : "password"} placeholder="••••••••" value={adminFormData.password} onChange={(e) => handleInputChange('password', e.target.value, setAdminFormData)} className="bg-white/10 border-white/20 text-white placeholder:text-gray-500" />
                           <Button type="button" variant="ghost" size="sm" className="absolute right-1 top-6 h-7 w-7 text-gray-400 hover:text-white" onClick={() => setShowAdminPassword(!showAdminPassword)}>
                            {showAdminPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                          </Button>
                        </div>
                        <Button type="submit" className="w-full bg-yellow-600 hover:bg-yellow-700 text-slate-900">
                          <UserCog className="w-4 h-4 mr-2" /> Registrar Admin
                        </Button>
                      </form>
                    </CardContent>
                  </Card>
                </motion.div>
                 <motion.div className="lg:col-span-1" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
                  <Card className="bg-white/5 border-white/10">
                    <CardHeader>
                      <CardTitle className="text-xl text-purple-400">Administradores Cadastrados ({admins.length})</CardTitle>
                    </CardHeader>
                    <CardContent>
                         {admins.length > 0 ? (
                          <ul className="space-y-3 max-h-96 overflow-y-auto pr-2">
                            {admins.map(admin => (
                              <li key={admin.id} className="flex items-center justify-between p-3 bg-white/5 rounded-md hover:bg-white/10 transition-colors">
                                <div className="flex items-center space-x-3">
                                  <Avatar className="h-9 w-9"><AvatarImage src={admin.avatar} /><AvatarFallback>{admin.name.split(' ').map(n=>n[0]).join('')}</AvatarFallback></Avatar>
                                  <div><p className="font-medium text-sm text-gray-200">{admin.name}</p><p className="text-xs text-gray-400">{admin.email}</p></div>
                                </div>
                                {admin.id !== user.id && (
                                  <AlertDialog>
                                    <AlertDialogTrigger asChild><Button variant="ghost" size="sm" className="text-red-400 hover:text-red-300 hover:bg-red-500/20"><Trash2 className="w-4 h-4" /></Button></AlertDialogTrigger>
                                    <AlertDialogContent className="bg-slate-800 text-white border-slate-700">
                                      <AlertDialogHeader><AlertDialogTitle>Confirmar Exclusão</AlertDialogTitle><AlertDialogDescription className="text-slate-400">Tem certeza que deseja excluir a conta de {admin.name}? Esta ação não pode ser desfeita.</AlertDialogDescription></AlertDialogHeader>
                                      <AlertDialogFooter><AlertDialogCancel className="bg-slate-700 hover:bg-slate-600 border-slate-600">Cancelar</AlertDialogCancel><AlertDialogAction onClick={() => handleDeleteUser(admin.id)} className="bg-red-600 hover:bg-red-700">Excluir</AlertDialogAction></AlertDialogFooter>
                                    </AlertDialogContent>
                                  </AlertDialog>
                                )}
                              </li>
                            ))}
                          </ul>
                        ) : (<p className="text-center text-gray-400 py-4">Nenhum outro administrador cadastrado.</p>)}
                    </CardContent>
                  </Card>
                </motion.div>
              </div>
            </TabsContent>
          </Tabs>
        </motion.div>
      </div>
    </div>
  );
};

export default AdminDashboard;
