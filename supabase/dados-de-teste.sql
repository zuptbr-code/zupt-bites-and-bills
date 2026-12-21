-- Gerado por `bun scripts/dados-de-teste.ts` a partir de src/lib/sample-data.ts. Não editar à mão.
-- As contas de exemplo do banco de TESTE (Etapa 49). A função reload_test_data() as recria.
insert into public.test_examples (key, data)
values ('contas', '{
  "accounts": [
    {
      "name": "Marina",
      "phone": "(35) 90000-0000",
      "email": "marina@exemplo.com",
      "roles": [
        "cliente"
      ],
      "addresses": [
        {
          "id": "casa",
          "label": "Casa",
          "street": "Rua das Flores",
          "number": "120",
          "complement": "",
          "district": "Centro",
          "city": "Pouso Alegre",
          "reference": "perto da praça"
        },
        {
          "id": "trabalho",
          "label": "Trabalho",
          "street": "Avenida Brasil",
          "number": "900",
          "complement": "sala 12",
          "district": "Jardim Novo",
          "city": "Pouso Alegre",
          "reference": ""
        }
      ],
      "courier": null
    },
    {
      "name": "Paulo",
      "phone": "(35) 98888-0000",
      "email": "loja@exemplo.com",
      "roles": [
        "loja"
      ],
      "addresses": [],
      "courier": null
    },
    {
      "name": "Rafael",
      "phone": "(35) 99812-3401",
      "email": "entregador@exemplo.com",
      "roles": [
        "entregador"
      ],
      "addresses": [],
      "courier": {
        "available": true,
        "screenOn": false
      }
    },
    {
      "name": "Dono da Zupt",
      "phone": "",
      "email": "dono@exemplo.com",
      "roles": [
        "dono"
      ],
      "addresses": [],
      "courier": null
    }
  ]
}'::jsonb)
on conflict (key) do update set data = excluded.data;
