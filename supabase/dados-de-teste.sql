-- Gerado por `bun scripts/dados-de-teste.ts` a partir de src/lib/sample-data.ts. Não editar à mão.
-- Os exemplos do banco de TESTE. A função reload_test_data() os recria.
-- As contas de exemplo (Etapa 49).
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
-- As lojas e os itens de exemplo (Etapa 50).
insert into public.test_examples (key, data)
values ('catalogo', '{
  "stores": [
    {
      "slug": "brasa-do-bairro",
      "owner_email": "loja@exemplo.com",
      "position": 0,
      "name": "Brasa do Bairro",
      "kind": "Hambúrguer",
      "category": "comida",
      "rating": "4,8",
      "reviews": 320,
      "minutes": 25,
      "delivery_cents": 490,
      "min_order_cents": 2000,
      "courier_cents": 0,
      "photo": "/__l5e/assets-v1/d292f408-2f15-4c7e-a41f-71e8035f99de/hamburguer.jpg",
      "cover": "/__l5e/assets-v1/9995ba9a-219f-4ac6-8dc6-c878696b2a53/capa-hamburguer.jpg",
      "alt": "Hambúrguer artesanal",
      "sections": [
        "Burgers",
        "Porções",
        "Bebidas"
      ],
      "open": true,
      "open_until": null,
      "about": "Hambúrguer artesanal feito na brasa, com pão da casa.",
      "address": {
        "street": "Rua das Palmeiras",
        "number": "85",
        "complement": "",
        "district": "Centro",
        "city": "Pouso Alegre"
      },
      "phone": "(35) 99801-1020",
      "hours": [
        {
          "open": true,
          "from": "18:00",
          "to": "23:30"
        },
        {
          "open": true,
          "from": "18:00",
          "to": "23:30"
        },
        {
          "open": true,
          "from": "18:00",
          "to": "23:30"
        },
        {
          "open": true,
          "from": "18:00",
          "to": "23:30"
        },
        {
          "open": true,
          "from": "18:00",
          "to": "23:30"
        },
        {
          "open": true,
          "from": "18:00",
          "to": "23:30"
        },
        {
          "open": true,
          "from": "18:00",
          "to": "23:30"
        }
      ],
      "status": "aprovada",
      "status_reason": "",
      "payments": {
        "cartao": true,
        "dinheiro": true
      },
      "new_order_sound": true,
      "district_fees": [
        {
          "district": "Santa Dorotéia",
          "cents": 690
        },
        {
          "district": "São Geraldo",
          "cents": 790
        }
      ],
      "billing": null,
      "whatsapp": null,
      "gallery": [],
      "pickup": false
    },
    {
      "slug": "cantina-da-nona",
      "owner_email": "loja@exemplo.com",
      "position": 1,
      "name": "Cantina da Nona",
      "kind": "Massas",
      "category": "comida",
      "rating": "4,9",
      "reviews": 214,
      "minutes": 40,
      "delivery_cents": 0,
      "min_order_cents": 0,
      "courier_cents": 500,
      "photo": "/__l5e/assets-v1/225dab0e-ff0e-4ecb-bfec-f5dd3b476746/massa.jpg",
      "cover": "/__l5e/assets-v1/225dab0e-ff0e-4ecb-bfec-f5dd3b476746/massa.jpg",
      "alt": "Prato de massa com molho de tomate e manjericão",
      "sections": [
        "Massas",
        "Sobremesas"
      ],
      "open": true,
      "open_until": null,
      "about": "Massas frescas feitas como na casa da nona.",
      "address": {
        "street": "Rua dos Ipês",
        "number": "210",
        "complement": "",
        "district": "Jardim Novo",
        "city": "Pouso Alegre"
      },
      "phone": "(35) 99702-3344",
      "hours": [
        {
          "open": true,
          "from": "11:00",
          "to": "23:00"
        },
        {
          "open": true,
          "from": "11:00",
          "to": "23:00"
        },
        {
          "open": true,
          "from": "11:00",
          "to": "23:00"
        },
        {
          "open": true,
          "from": "11:00",
          "to": "23:00"
        },
        {
          "open": true,
          "from": "11:00",
          "to": "23:00"
        },
        {
          "open": true,
          "from": "11:00",
          "to": "23:00"
        },
        {
          "open": true,
          "from": "11:00",
          "to": "23:00"
        }
      ],
      "status": "aprovada",
      "status_reason": "",
      "payments": {
        "cartao": true,
        "dinheiro": true
      },
      "new_order_sound": true,
      "district_fees": null,
      "billing": null,
      "whatsapp": null,
      "gallery": [],
      "pickup": false
    },
    {
      "slug": "mercado-sol",
      "owner_email": "loja@exemplo.com",
      "position": 2,
      "name": "Mercado Sol",
      "kind": "Mercado",
      "category": "mercado",
      "rating": "4,7",
      "reviews": 158,
      "minutes": 35,
      "delivery_cents": 390,
      "min_order_cents": 0,
      "courier_cents": 0,
      "photo": "/__l5e/assets-v1/a04326eb-ef9c-4d91-90ce-79aca1170eab/cesta.jpg",
      "cover": "/__l5e/assets-v1/a04326eb-ef9c-4d91-90ce-79aca1170eab/cesta.jpg",
      "alt": "Cesta com pão, frutas e verduras",
      "sections": [
        "Hortifruti",
        "Padaria",
        "Laticínios"
      ],
      "open": true,
      "open_until": null,
      "about": "Mercado do bairro com hortifrúti, padaria e o básico do dia a dia.",
      "address": {
        "street": "Rua do Comércio",
        "number": "300",
        "complement": "",
        "district": "Centro",
        "city": "Pouso Alegre"
      },
      "phone": "(35) 99603-5566",
      "hours": [
        {
          "open": true,
          "from": "07:00",
          "to": "21:00"
        },
        {
          "open": true,
          "from": "07:00",
          "to": "21:00"
        },
        {
          "open": true,
          "from": "07:00",
          "to": "21:00"
        },
        {
          "open": true,
          "from": "07:00",
          "to": "21:00"
        },
        {
          "open": true,
          "from": "07:00",
          "to": "21:00"
        },
        {
          "open": true,
          "from": "07:00",
          "to": "21:00"
        },
        {
          "open": true,
          "from": "08:00",
          "to": "13:00"
        }
      ],
      "status": "aprovada",
      "status_reason": "",
      "payments": {
        "cartao": true,
        "dinheiro": true
      },
      "new_order_sound": true,
      "district_fees": null,
      "billing": null,
      "whatsapp": null,
      "gallery": [],
      "pickup": false
    },
    {
      "slug": "farmacia-saude",
      "owner_email": "loja@exemplo.com",
      "position": 3,
      "name": "Farmácia Saúde",
      "kind": "Farmácia",
      "category": "farmacia",
      "rating": "Nova",
      "reviews": 0,
      "minutes": 30,
      "delivery_cents": 490,
      "min_order_cents": 0,
      "courier_cents": 0,
      "photo": "",
      "cover": "",
      "alt": "Farmácia Saúde",
      "sections": [
        "Higiene",
        "Cuidados",
        "Bem-estar"
      ],
      "open": true,
      "open_until": null,
      "about": "Farmácia do bairro com higiene, cuidados e bem-estar.",
      "address": {
        "street": "Rua das Hortênsias",
        "number": "52",
        "complement": "",
        "district": "Centro",
        "city": "Pouso Alegre"
      },
      "phone": "(35) 99504-2121",
      "hours": [
        {
          "open": true,
          "from": "07:00",
          "to": "22:00"
        },
        {
          "open": true,
          "from": "07:00",
          "to": "22:00"
        },
        {
          "open": true,
          "from": "07:00",
          "to": "22:00"
        },
        {
          "open": true,
          "from": "07:00",
          "to": "22:00"
        },
        {
          "open": true,
          "from": "07:00",
          "to": "22:00"
        },
        {
          "open": true,
          "from": "07:00",
          "to": "22:00"
        },
        {
          "open": true,
          "from": "07:00",
          "to": "22:00"
        }
      ],
      "status": "aprovada",
      "status_reason": "",
      "payments": {
        "cartao": true,
        "dinheiro": true
      },
      "new_order_sound": true,
      "district_fees": null,
      "billing": null,
      "whatsapp": null,
      "gallery": [],
      "pickup": false
    },
    {
      "slug": "pet-amigo",
      "owner_email": "loja@exemplo.com",
      "position": 4,
      "name": "Pet Amigo",
      "kind": "Pet shop",
      "category": "pet",
      "rating": "Nova",
      "reviews": 0,
      "minutes": 35,
      "delivery_cents": 590,
      "min_order_cents": 2000,
      "courier_cents": 0,
      "photo": "",
      "cover": "",
      "alt": "Pet Amigo",
      "sections": [
        "Cachorro",
        "Gato",
        "Brinquedos"
      ],
      "open": true,
      "open_until": null,
      "about": "Pet shop com ração, petiscos e brinquedos para cachorro e gato.",
      "address": {
        "street": "Rua dos Girassóis",
        "number": "140",
        "complement": "",
        "district": "Jardim Novo",
        "city": "Pouso Alegre"
      },
      "phone": "(35) 99405-6767",
      "hours": [
        {
          "open": true,
          "from": "08:00",
          "to": "19:00"
        },
        {
          "open": true,
          "from": "08:00",
          "to": "19:00"
        },
        {
          "open": true,
          "from": "08:00",
          "to": "19:00"
        },
        {
          "open": true,
          "from": "08:00",
          "to": "19:00"
        },
        {
          "open": true,
          "from": "08:00",
          "to": "19:00"
        },
        {
          "open": true,
          "from": "08:00",
          "to": "19:00"
        },
        {
          "open": true,
          "from": "09:00",
          "to": "13:00"
        }
      ],
      "status": "aprovada",
      "status_reason": "",
      "payments": {
        "cartao": true,
        "dinheiro": true
      },
      "new_order_sound": true,
      "district_fees": null,
      "billing": null,
      "whatsapp": null,
      "gallery": [],
      "pickup": false
    }
  ],
  "items": [
    {
      "id": "brasa-classico",
      "store_slug": "brasa-do-bairro",
      "position": 0,
      "section": "Burgers",
      "name": "Brasa Clássico",
      "description": "Pão brioche, carne de 160 g, queijo, alface e molho da casa",
      "price_cents": 2890,
      "photo": "/__l5e/assets-v1/d292f408-2f15-4c7e-a41f-71e8035f99de/hamburguer.jpg",
      "alt": "Hambúrguer artesanal",
      "available": true,
      "removed": false,
      "options": [
        {
          "id": "adicionais",
          "name": "Adicionais",
          "kind": "varios",
          "max": 3,
          "choices": [
            {
              "id": "bacon",
              "name": "Bacon",
              "priceCents": 400
            },
            {
              "id": "cheddar",
              "name": "Cheddar",
              "priceCents": 300
            },
            {
              "id": "ovo",
              "name": "Ovo",
              "priceCents": 250
            }
          ]
        }
      ],
      "weight_step": null,
      "badge": null
    },
    {
      "id": "brasa-duplo",
      "store_slug": "brasa-do-bairro",
      "position": 1,
      "section": "Burgers",
      "name": "Brasa Duplo",
      "description": "Duas carnes de 120 g, cheddar e bacon",
      "price_cents": 3690,
      "photo": "/__l5e/assets-v1/42f6e54e-6746-4bd9-9ce9-00c1f5a98c30/hamburguer-duplo.jpg",
      "alt": "Hambúrguer duplo com bacon",
      "available": true,
      "removed": false,
      "options": [
        {
          "id": "ponto",
          "name": "Ponto da carne",
          "kind": "um",
          "max": 1,
          "choices": [
            {
              "id": "mal",
              "name": "Mal passada",
              "priceCents": 0
            },
            {
              "id": "ponto",
              "name": "Ao ponto",
              "priceCents": 0
            },
            {
              "id": "bem",
              "name": "Bem passada",
              "priceCents": 0
            }
          ]
        }
      ],
      "weight_step": null,
      "badge": null
    },
    {
      "id": "batata-rustica",
      "store_slug": "brasa-do-bairro",
      "position": 2,
      "section": "Porções",
      "name": "Batata rústica",
      "description": "Porção de 300 g com alecrim",
      "price_cents": 1600,
      "photo": "/__l5e/assets-v1/31f14c2b-d295-4654-8cea-598b75c42382/batata-rustica.jpg",
      "alt": "Batata rústica com alecrim",
      "available": true,
      "removed": false,
      "options": null,
      "weight_step": null,
      "badge": null
    },
    {
      "id": "guarana-lata",
      "store_slug": "brasa-do-bairro",
      "position": 3,
      "section": "Bebidas",
      "name": "Guaraná lata",
      "description": "350 ml, bem gelado",
      "price_cents": 650,
      "photo": "/__l5e/assets-v1/d8e8e454-720c-48b6-87dc-5f417843cd93/guarana.jpg",
      "alt": "Copo de guaraná com gelo",
      "available": true,
      "removed": false,
      "options": null,
      "weight_step": null,
      "badge": null
    },
    {
      "id": "espaguete-ao-sugo",
      "store_slug": "cantina-da-nona",
      "position": 4,
      "section": "Massas",
      "name": "Espaguete ao sugo",
      "description": "Molho de tomate fresco, manjericão e parmesão",
      "price_cents": 3490,
      "photo": "/__l5e/assets-v1/225dab0e-ff0e-4ecb-bfec-f5dd3b476746/massa.jpg",
      "alt": "Espaguete com molho de tomate e manjericão",
      "available": true,
      "removed": false,
      "options": [
        {
          "id": "tamanho",
          "name": "Tamanho",
          "kind": "um",
          "max": 1,
          "choices": [
            {
              "id": "individual",
              "name": "Individual",
              "priceCents": 0
            },
            {
              "id": "dois",
              "name": "Para dois",
              "priceCents": 2500
            }
          ]
        }
      ],
      "weight_step": null,
      "badge": null
    },
    {
      "id": "lasanha-da-casa",
      "store_slug": "cantina-da-nona",
      "position": 5,
      "section": "Massas",
      "name": "Lasanha da casa",
      "description": "Massa fresca, molho de carne e queijo gratinado",
      "price_cents": 3900,
      "photo": "/__l5e/assets-v1/9123be07-eaa3-4d5b-81ba-a360c359c1e9/lasanha.jpg",
      "alt": "Fatia de lasanha com molho de carne",
      "available": true,
      "removed": false,
      "options": null,
      "weight_step": null,
      "badge": null
    },
    {
      "id": "nhoque-ao-pesto",
      "store_slug": "cantina-da-nona",
      "position": 6,
      "section": "Massas",
      "name": "Nhoque ao pesto",
      "description": "Nhoque de batata, pesto de manjericão e parmesão",
      "price_cents": 3690,
      "photo": "/__l5e/assets-v1/c00e7f76-60f4-411d-aa46-75027a58559f/nhoque.jpg",
      "alt": "Nhoque com pesto de manjericão",
      "available": true,
      "removed": false,
      "options": null,
      "weight_step": null,
      "badge": null
    },
    {
      "id": "tiramisu",
      "store_slug": "cantina-da-nona",
      "position": 7,
      "section": "Sobremesas",
      "name": "Tiramisù",
      "description": "Creme de mascarpone, café e cacau",
      "price_cents": 1890,
      "photo": "/__l5e/assets-v1/5223e49f-c571-4085-a8c0-b875de12ffed/tiramisu.jpg",
      "alt": "Fatia de tiramisù com cacau",
      "available": true,
      "removed": false,
      "options": null,
      "weight_step": null,
      "badge": null
    },
    {
      "id": "cesta-da-semana",
      "store_slug": "mercado-sol",
      "position": 8,
      "section": "Hortifruti",
      "name": "Cesta da semana",
      "description": "Frutas e verduras frescas para a semana",
      "price_cents": 5990,
      "photo": "/__l5e/assets-v1/a04326eb-ef9c-4d91-90ce-79aca1170eab/cesta.jpg",
      "alt": "Cesta com frutas e verduras",
      "available": true,
      "removed": false,
      "options": null,
      "weight_step": null,
      "badge": null
    },
    {
      "id": "pao-caseiro",
      "store_slug": "mercado-sol",
      "position": 9,
      "section": "Padaria",
      "name": "Pão caseiro",
      "description": "Pão de fermentação natural, 500 g",
      "price_cents": 1490,
      "photo": "/__l5e/assets-v1/2409736a-c33d-4908-a480-160f98300141/pao-caseiro.jpg",
      "alt": "Pão caseiro fatiado",
      "available": true,
      "removed": false,
      "options": null,
      "weight_step": null,
      "badge": null
    },
    {
      "id": "queijo-minas",
      "store_slug": "mercado-sol",
      "position": 10,
      "section": "Laticínios",
      "name": "Queijo minas frescal",
      "description": "Peça de 500 g",
      "price_cents": 2990,
      "photo": "/__l5e/assets-v1/fddcd500-d22f-4948-a3af-b34fddc67c05/queijo-minas.jpg",
      "alt": "Queijo minas frescal numa tábua",
      "available": true,
      "removed": false,
      "options": null,
      "weight_step": null,
      "badge": null
    },
    {
      "id": "mucarela-fatiada",
      "store_slug": "mercado-sol",
      "position": 11,
      "section": "Laticínios",
      "name": "Muçarela fatiada",
      "description": "Fatiada na hora. Você escolhe o peso",
      "price_cents": 4990,
      "photo": "/__l5e/assets-v1/fddcd500-d22f-4948-a3af-b34fddc67c05/queijo-minas.jpg",
      "alt": "Queijo numa tábua",
      "available": true,
      "removed": false,
      "options": null,
      "weight_step": 100,
      "badge": null
    },
    {
      "id": "banana-prata",
      "store_slug": "mercado-sol",
      "position": 12,
      "section": "Hortifruti",
      "name": "Banana prata",
      "description": "Madura, do produtor da região. Você escolhe o peso",
      "price_cents": 790,
      "photo": "/__l5e/assets-v1/a04326eb-ef9c-4d91-90ce-79aca1170eab/cesta.jpg",
      "alt": "Cesta com frutas e verduras",
      "available": true,
      "removed": false,
      "options": null,
      "weight_step": 500,
      "badge": null
    },
    {
      "id": "leite-integral",
      "store_slug": "mercado-sol",
      "position": 13,
      "section": "Laticínios",
      "name": "Leite integral",
      "description": "Garrafa de 1 litro",
      "price_cents": 660,
      "photo": "/__l5e/assets-v1/a040f59d-0fe3-4d9e-a88d-7d855c54fa27/leite.jpg",
      "alt": "Garrafa e copo de leite",
      "available": true,
      "removed": false,
      "options": null,
      "weight_step": null,
      "badge": null
    },
    {
      "id": "escova-de-dentes",
      "store_slug": "farmacia-saude",
      "position": 14,
      "section": "Higiene",
      "name": "Escova de dentes macia",
      "description": "Cerdas macias, 1 unidade",
      "price_cents": 890,
      "photo": "",
      "alt": "",
      "available": true,
      "removed": false,
      "options": null,
      "weight_step": null,
      "badge": null
    },
    {
      "id": "alcool-em-gel",
      "store_slug": "farmacia-saude",
      "position": 15,
      "section": "Higiene",
      "name": "Álcool em gel 70%",
      "description": "Frasco de 500 ml",
      "price_cents": 1290,
      "photo": "",
      "alt": "",
      "available": true,
      "removed": false,
      "options": null,
      "weight_step": null,
      "badge": null
    },
    {
      "id": "protetor-solar",
      "store_slug": "farmacia-saude",
      "position": 16,
      "section": "Cuidados",
      "name": "Protetor solar FPS 50",
      "description": "Frasco de 200 ml",
      "price_cents": 4990,
      "photo": "",
      "alt": "",
      "available": true,
      "removed": false,
      "options": null,
      "weight_step": null,
      "badge": null
    },
    {
      "id": "curativos",
      "store_slug": "farmacia-saude",
      "position": 17,
      "section": "Cuidados",
      "name": "Curativos",
      "description": "Caixa com 10 unidades",
      "price_cents": 790,
      "photo": "",
      "alt": "",
      "available": true,
      "removed": false,
      "options": null,
      "weight_step": null,
      "badge": null
    },
    {
      "id": "termometro-digital",
      "store_slug": "farmacia-saude",
      "position": 18,
      "section": "Bem-estar",
      "name": "Termômetro digital",
      "description": "Com aviso sonoro",
      "price_cents": 2490,
      "photo": "",
      "alt": "",
      "available": true,
      "removed": false,
      "options": null,
      "weight_step": null,
      "badge": null
    },
    {
      "id": "bolsa-termica",
      "store_slug": "farmacia-saude",
      "position": 19,
      "section": "Bem-estar",
      "name": "Bolsa térmica",
      "description": "Para água quente ou gelo",
      "price_cents": 3490,
      "photo": "",
      "alt": "",
      "available": true,
      "removed": false,
      "options": null,
      "weight_step": null,
      "badge": null
    },
    {
      "id": "racao-para-cachorro",
      "store_slug": "pet-amigo",
      "position": 20,
      "section": "Cachorro",
      "name": "Ração para cachorro adulto",
      "description": "A granel, para porte médio. Você escolhe o peso",
      "price_cents": 1890,
      "photo": "",
      "alt": "",
      "available": true,
      "removed": false,
      "options": null,
      "weight_step": 500,
      "badge": null
    },
    {
      "id": "petisco-de-frango",
      "store_slug": "pet-amigo",
      "position": 21,
      "section": "Cachorro",
      "name": "Petisco de frango",
      "description": "Pacote de 65 g",
      "price_cents": 990,
      "photo": "",
      "alt": "",
      "available": true,
      "removed": false,
      "options": null,
      "weight_step": null,
      "badge": null
    },
    {
      "id": "racao-para-gato",
      "store_slug": "pet-amigo",
      "position": 22,
      "section": "Gato",
      "name": "Ração para gato adulto",
      "description": "Pacote de 1 kg",
      "price_cents": 3290,
      "photo": "",
      "alt": "",
      "available": true,
      "removed": false,
      "options": null,
      "weight_step": null,
      "badge": null
    },
    {
      "id": "areia-higienica",
      "store_slug": "pet-amigo",
      "position": 23,
      "section": "Gato",
      "name": "Areia higiênica",
      "description": "Pacote de 4 kg",
      "price_cents": 2190,
      "photo": "",
      "alt": "",
      "available": true,
      "removed": false,
      "options": null,
      "weight_step": null,
      "badge": null
    },
    {
      "id": "bolinha-de-borracha",
      "store_slug": "pet-amigo",
      "position": 24,
      "section": "Brinquedos",
      "name": "Bolinha de borracha",
      "description": "Para cachorro de porte médio",
      "price_cents": 1290,
      "photo": "",
      "alt": "",
      "available": true,
      "removed": false,
      "options": null,
      "weight_step": null,
      "badge": null
    },
    {
      "id": "arranhador",
      "store_slug": "pet-amigo",
      "position": 25,
      "section": "Brinquedos",
      "name": "Arranhador para gato",
      "description": "Com bolinha pendurada",
      "price_cents": 5990,
      "photo": "",
      "alt": "",
      "available": true,
      "removed": false,
      "options": null,
      "weight_step": null,
      "badge": null
    }
  ]
}'::jsonb)
on conflict (key) do update set data = excluded.data;
