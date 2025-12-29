// src/components/PlanTemplateManager.jsx

import React from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Plus, BookCopy, Trash2 } from 'lucide-react';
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

const PlanTemplateManager = ({ templates = [], onAddNew, onDelete }) => {
  return (
    <Card>
      {/* ✅ CORREÇÃO DE LAYOUT: O cabeçalho agora alinha os itens corretamente */}
      <CardHeader className="flex flex-row items-start justify-between gap-4">
        <div className="flex-1">
            <CardTitle>Planos de Treino Modelo</CardTitle>
            <CardDescription className="mt-1">
                Crie e gerencie planos reutilizáveis para aplicar aos seus alunos.
            </CardDescription>
        </div>
        <Button onClick={onAddNew} className="shrink-0">
            <Plus className="w-4 h-4 mr-2" /> Criar Novo Modelo
        </Button>
      </CardHeader>
      <CardContent>
        {templates.length > 0 ? (
            <div className="space-y-3">
                {templates.map((template, index) => (
                    <motion.div
                        key={template.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.05 }}
                        className="p-3 border rounded-lg flex justify-between items-center bg-slate-50"
                    >
                        <p className="font-semibold text-slate-800">{template.plan_name}</p>
                        <AlertDialog>
                            <AlertDialogTrigger asChild>
                                <Button variant="ghost" size="icon" className="text-red-500 hover:bg-red-100 h-8 w-8">
                                    <Trash2 className="w-4 h-4" />
                                </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                                <AlertDialogHeader>
                                    <AlertDialogTitle>Confirmar Exclusão</AlertDialogTitle>
                                    <AlertDialogDescription>
                                        Tem certeza que deseja apagar o modelo "{template.plan_name}"? Esta ação não pode ser desfeita.
                                    </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                    <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                    <AlertDialogAction onClick={() => onDelete(template.id)}>Excluir</AlertDialogAction>
                                </AlertDialogFooter>
                            </AlertDialogContent>
                        </AlertDialog>
                    </motion.div>
                ))}
            </div>
        ) : (
            <div className="text-center text-gray-500 p-12 border-2 border-dashed rounded-lg">
                <BookCopy className="mx-auto h-12 w-12 text-gray-300 mb-4" />
                <h3 className="font-semibold text-lg">Nenhum plano modelo encontrado</h3>
                <p className="text-sm">Clique em "Criar Novo Modelo" para começar.</p>
            </div>
        )}
      </CardContent>
    </Card>
  );
};

export default PlanTemplateManager;