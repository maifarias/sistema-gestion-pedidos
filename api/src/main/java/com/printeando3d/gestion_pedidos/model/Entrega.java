package com.printeando3d.gestion_pedidos.model;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.*;
import lombok.Data;

import java.util.Date;

@Entity
@Table(name = "entregas")
@Data
public class Entrega {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @JsonProperty("id") // Esto fuerza a que aparezca en el JSON
    private Long id;

    @Enumerated(EnumType.STRING)
    private TipoEntrega tipo;

    @Enumerated(EnumType.STRING)
    private EstadoEntrega estado;

    private Date fechaYhora;
    private String direccion;

    @OneToOne(mappedBy = "entrega")
    @com.fasterxml.jackson.annotation.JsonIgnore
    private Pedido pedido;

    // Constructor vacío necesario para JPA
    public Entrega() {}
}
