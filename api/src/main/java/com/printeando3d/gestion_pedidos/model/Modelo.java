package com.printeando3d.gestion_pedidos.model;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.*;
import lombok.Data;


import java.util.List;

@Entity
@Table(name = "modelo")
@Data
public class Modelo {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @JsonProperty("id") // Esto fuerza a que aparezca en el JSON
    private Long id;

    private String descripcion;
    private boolean esPersonalizado;
    private double horasDisenoNecesarias;

    @OneToMany(cascade = CascadeType.ALL)
    @JoinColumn(name = "id_modelo")
    @com.fasterxml.jackson.annotation.JsonIgnore
    private List<VarianteModelo> variantes;

    @ManyToOne
    @JoinColumn(name = "id_categoria")
    private Categoria categoria;

    // Constructor vacío necesario para JPA
    public Modelo() {}
}