package cn.edu.sdu.java.server.models;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
@Getter
@Setter
@Entity
@Table(	name = "scholarship",
        uniqueConstraints = {
        })
public class Scholarship {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer scholarshipId;

    @ManyToOne
    @JoinColumn(name = "personId")
    private Student student;

    private String scholarshipName;
    private Integer amount;
    private String academicYear;
    private Integer scholarshipTypeId;

}
