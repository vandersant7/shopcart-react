import {
  Alert,
  Box,
  Button,
  Chip,
  Container,
  Divider,
  FormControl,
  Grid,
  InputLabel,
  MenuItem,
  Select,
  Skeleton,
  Stack,
  Tab,
  Tabs,
  TextField,
  Typography,
} from "@mui/material";
import { useEffect, useState, type FormEvent } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext/useAuth";
import { formatBrlCents } from "../../../domain/money";
import { orderStatusLabels, paymentMethodLabels } from "../../../domain/order";
import type { Product, ProductCategory } from "../../../domain/product";
import {
  createAdminProduct,
  fetchAdminOrders,
  fetchAdminProducts,
  productImagePaths,
  updateAdminOrderStatus,
  updateAdminProduct,
  type AdminOrder,
} from "../../../services/admin";
import { ApiRequestError } from "../../../services/api";
import { fetchCategories } from "../../../services/catalog";

interface ProductForm {
  name: string;
  description: string;
  price: string;
  stock: string;
  imagePath: string;
  categoryId: string;
}

const emptyForm: ProductForm = {
  name: "",
  description: "",
  price: "",
  stock: "0",
  imagePath: productImagePaths[0],
  categoryId: "",
};

const statusColors = {
  pending: "warning",
  confirmed: "success",
  cancelled: "error",
} as const;

function errorMessage(error: unknown): string {
  return error instanceof ApiRequestError
    ? error.message
    : "Não foi possível concluir agora. Tente novamente.";
}

export default function Admin() {
  const { user, loading } = useAuth();
  const [tab, setTab] = useState(0);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<ProductCategory[]>([]);
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [loadState, setLoadState] = useState<"loading" | "ready" | "error">(
    "loading",
  );
  const [reloadCount, setReloadCount] = useState(0);
  const [form, setForm] = useState<ProductForm>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formError, setFormError] = useState("");
  const [feedback, setFeedback] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user?.role !== "admin") return;
    const controller = new AbortController();
    Promise.all([
      fetchAdminProducts(controller.signal),
      fetchCategories(controller.signal),
      fetchAdminOrders(controller.signal),
    ])
      .then(([productData, categoryData, orderData]) => {
        setProducts(productData);
        setCategories(categoryData);
        setOrders(orderData);
        setLoadState("ready");
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError")
          return;
        setLoadState("error");
      });
    return () => controller.abort();
  }, [user, reloadCount]);

  if (loading) return null;
  if (!user) return <Navigate to="/login" state={{ from: "/admin" }} replace />;
  if (user.role !== "admin") return <Navigate to="/" replace />;

  const startEdit = (product: Product): void => {
    setEditingId(product.id);
    setForm({
      name: product.name,
      description: product.description,
      price: (product.priceCents / 100).toFixed(2).replace(".", ","),
      stock: String(product.stock),
      imagePath: product.imagePath,
      categoryId: product.category.id,
    });
    setFormError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>,
  ): Promise<void> => {
    event.preventDefault();
    const priceCents = Math.round(
      Number(form.price.replace(/\./g, "").replace(",", ".")) * 100,
    );
    const stock = Number(form.stock);
    if (!form.categoryId) {
      setFormError("Escolha a categoria.");
      return;
    }
    if (!Number.isFinite(priceCents) || priceCents < 1) {
      setFormError("Informe um preço válido maior que zero.");
      return;
    }
    if (!Number.isInteger(stock) || stock < 0) {
      setFormError("Informe um estoque válido.");
      return;
    }

    setSaving(true);
    setFormError("");
    try {
      const input = {
        name: form.name,
        description: form.description,
        priceCents,
        stock,
        imagePath: form.imagePath,
        categoryId: form.categoryId,
      };
      if (editingId) {
        const updated = await updateAdminProduct(editingId, input);
        setProducts((previous) =>
          previous.map((product) =>
            product.id === updated.id ? updated : product,
          ),
        );
        setFeedback(`Produto ${updated.name} atualizado.`);
      } else {
        const created = await createAdminProduct(input);
        setProducts((previous) => [created, ...previous]);
        setFeedback(`Produto ${created.name} criado.`);
      }
      setEditingId(null);
      setForm(emptyForm);
    } catch (error) {
      setFormError(errorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (product: Product): Promise<void> => {
    try {
      const updated = await updateAdminProduct(product.id, {
        active: !product.active,
      });
      setProducts((previous) =>
        previous.map((candidate) =>
          candidate.id === updated.id ? updated : candidate,
        ),
      );
      setFeedback(
        updated.active
          ? `${updated.name} ativado no catálogo.`
          : `${updated.name} desativado do catálogo.`,
      );
    } catch (error) {
      setFormError(errorMessage(error));
    }
  };

  const changeOrderStatus = async (
    order: AdminOrder,
    status: "confirmed" | "cancelled",
  ): Promise<void> => {
    try {
      const updated = await updateAdminOrderStatus(order.id, status);
      setOrders((previous) =>
        previous.map((candidate) =>
          candidate.id === updated.id ? updated : candidate,
        ),
      );
      setFeedback(
        status === "confirmed"
          ? `Pedido #${updated.number} confirmado.`
          : `Pedido #${updated.number} cancelado e estoque devolvido.`,
      );
    } catch (error) {
      setFormError(errorMessage(error));
    }
  };

  return (
    <Container maxWidth="lg" sx={{ py: { xs: 4, md: 6 } }}>
      <Typography variant="h4" component="h1" fontWeight="bold" gutterBottom>
        Área administrativa
      </Typography>
      <Typography color="text.secondary" sx={{ mb: 2 }}>
        Gestão de produtos e pedidos demonstrativos. Produtos são desativados,
        nunca apagados, para preservar o histórico.
      </Typography>

      {feedback && (
        <Alert
          severity="success"
          sx={{ mb: 2 }}
          onClose={() => setFeedback("")}
        >
          {feedback}
        </Alert>
      )}
      {formError && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setFormError("")}>
          {formError}
        </Alert>
      )}

      <Tabs value={tab} onChange={(_event, value: number) => setTab(value)}>
        <Tab label="Produtos" />
        <Tab label="Pedidos" />
      </Tabs>
      <Divider sx={{ mb: 3 }} />

      {loadState === "loading" && (
        <Stack spacing={2} aria-label="Carregando área administrativa">
          <Skeleton variant="rounded" height={180} />
          <Skeleton variant="rounded" height={180} />
        </Stack>
      )}

      {loadState === "error" && (
        <Alert
          severity="error"
          action={
            <Button
              color="inherit"
              onClick={() => {
                setLoadState("loading");
                setReloadCount((count) => count + 1);
              }}
            >
              Tentar novamente
            </Button>
          }
        >
          Não foi possível carregar a área administrativa agora.
        </Alert>
      )}

      {loadState === "ready" && tab === 0 && (
        <Grid container spacing={3}>
          <Grid size={{ xs: 12, md: 4 }}>
            <Box
              component="form"
              onSubmit={handleSubmit}
              sx={{ p: 2, boxShadow: 2, borderRadius: 2 }}
            >
              <Typography variant="h6" gutterBottom>
                {editingId ? "Editar produto" : "Novo produto"}
              </Typography>
              <Stack spacing={2}>
                <TextField
                  label="Nome"
                  value={form.name}
                  onChange={(event) =>
                    setForm({ ...form, name: event.target.value })
                  }
                  required
                />
                <TextField
                  label="Descrição"
                  value={form.description}
                  onChange={(event) =>
                    setForm({ ...form, description: event.target.value })
                  }
                  multiline
                  minRows={3}
                  required
                />
                <TextField
                  label="Preço (R$)"
                  value={form.price}
                  onChange={(event) =>
                    setForm({ ...form, price: event.target.value })
                  }
                  placeholder="199,90"
                  required
                />
                <TextField
                  label="Estoque"
                  type="number"
                  value={form.stock}
                  onChange={(event) =>
                    setForm({ ...form, stock: event.target.value })
                  }
                  required
                />
                <FormControl fullWidth>
                  <InputLabel id="categoria-admin-label">Categoria</InputLabel>
                  <Select
                    labelId="categoria-admin-label"
                    label="Categoria"
                    value={form.categoryId}
                    onChange={(event) =>
                      setForm({ ...form, categoryId: event.target.value })
                    }
                  >
                    {categories.map((category) => (
                      <MenuItem key={category.id} value={category.id}>
                        {category.name}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
                <FormControl fullWidth>
                  <InputLabel id="imagem-admin-label">Imagem</InputLabel>
                  <Select
                    labelId="imagem-admin-label"
                    label="Imagem"
                    value={form.imagePath}
                    onChange={(event) =>
                      setForm({ ...form, imagePath: event.target.value })
                    }
                  >
                    {productImagePaths.map((path) => (
                      <MenuItem key={path} value={path}>
                        {path.replace("/products/", "").replace(".webp", "")}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
                <Button type="submit" variant="contained" disabled={saving}>
                  {saving
                    ? "Salvando..."
                    : editingId
                      ? "Salvar alterações"
                      : "Criar produto"}
                </Button>
                {editingId && (
                  <Button
                    variant="outlined"
                    onClick={() => {
                      setEditingId(null);
                      setForm(emptyForm);
                    }}
                  >
                    Cancelar edição
                  </Button>
                )}
              </Stack>
            </Box>
          </Grid>

          <Grid size={{ xs: 12, md: 8 }}>
            <Stack spacing={2}>
              {products.map((product) => (
                <Box
                  key={product.id}
                  sx={{
                    p: 2,
                    boxShadow: 2,
                    borderRadius: 2,
                    display: "flex",
                    gap: 2,
                    alignItems: "center",
                    opacity: product.active ? 1 : 0.65,
                  }}
                >
                  <Box
                    component="img"
                    src={product.imagePath}
                    alt=""
                    sx={{
                      width: 72,
                      height: 72,
                      objectFit: "cover",
                      borderRadius: 1,
                    }}
                  />
                  <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                    <Typography fontWeight="bold">{product.name}</Typography>
                    <Typography variant="body2" color="text.secondary">
                      {product.category.name} ·{" "}
                      {formatBrlCents(product.priceCents)} · estoque{" "}
                      {product.stock}
                    </Typography>
                    <Chip
                      label={product.active ? "Ativo" : "Desativado"}
                      color={product.active ? "success" : "default"}
                      size="small"
                      sx={{ mt: 1 }}
                    />
                  </Box>
                  <Stack spacing={1}>
                    <Button
                      size="small"
                      variant="outlined"
                      onClick={() => startEdit(product)}
                    >
                      Editar
                    </Button>
                    <Button
                      size="small"
                      variant="outlined"
                      color={product.active ? "error" : "success"}
                      onClick={() => void toggleActive(product)}
                    >
                      {product.active ? "Desativar" : "Ativar"}
                    </Button>
                  </Stack>
                </Box>
              ))}
            </Stack>
          </Grid>
        </Grid>
      )}

      {loadState === "ready" && tab === 1 && (
        <Stack spacing={2}>
          {orders.length === 0 && (
            <Typography color="text.secondary">
              Nenhum pedido registrado ainda.
            </Typography>
          )}
          {orders.map((order) => (
            <Box key={order.id} sx={{ p: 2, boxShadow: 2, borderRadius: 2 }}>
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                  gap: 2,
                  flexWrap: "wrap",
                  alignItems: "center",
                }}
              >
                <Typography variant="h6">Pedido #{order.number}</Typography>
                <Chip
                  label={orderStatusLabels[order.status]}
                  color={statusColors[order.status]}
                  size="small"
                />
              </Box>
              <Typography variant="body2" color="text.secondary">
                {order.customer.name} ({order.customer.email}) ·{" "}
                {paymentMethodLabels[order.paymentMethod]} ·{" "}
                {formatBrlCents(order.totalCents)}
              </Typography>
              <Typography variant="body2" sx={{ mt: 1 }}>
                {order.items
                  .map((item) => `${item.productName} x${item.quantity}`)
                  .join(" · ")}
              </Typography>
              <Stack direction="row" spacing={1} sx={{ mt: 2 }}>
                {order.status === "pending" && (
                  <Button
                    size="small"
                    variant="contained"
                    onClick={() => void changeOrderStatus(order, "confirmed")}
                  >
                    Confirmar
                  </Button>
                )}
                {order.status !== "cancelled" && (
                  <Button
                    size="small"
                    variant="outlined"
                    color="error"
                    onClick={() => void changeOrderStatus(order, "cancelled")}
                  >
                    Cancelar e devolver estoque
                  </Button>
                )}
              </Stack>
            </Box>
          ))}
        </Stack>
      )}
    </Container>
  );
}
