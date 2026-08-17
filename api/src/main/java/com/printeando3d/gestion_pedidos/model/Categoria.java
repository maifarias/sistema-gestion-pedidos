package com.printeando3d.gestion_pedidos.model;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.*;
import lombok.Data;

import java.util.List;

@Entity
@Table(name = "categoria")
@Data
public class Categoria {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @JsonProperty("id") // Esto fuerza a que aparezca en el JSON
    private Long id;

    private String descripcion;
    private double costoInsumoBase;

    @OneToMany(mappedBy = "categoria", cascade = CascadeType.ALL)
    @com.fasterxml.jackson.annotation.JsonIgnore
    private List<Modelo> modelos;

    // Constructor vacío necesario para JPA
    public Categoria () {}
}
