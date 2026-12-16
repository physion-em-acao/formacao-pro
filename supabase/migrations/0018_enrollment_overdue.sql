-- Separa "em atraso" (assinatura atrasada/inadimplente/suspensa) de "expirada"
-- (fatura vencida sem pagamento). Ambos removem o acesso.
-- Matrículas antigas em atraso continuam como 'expired' até a próxima
-- reconciliação de assinaturas, que consulta o status atual na Eduzz.

alter type public.enrollment_status add value if not exists 'overdue' after 'expired';
