package cn.edu.sdu.java.server.models;

import jakarta.persistence.*;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

import java.util.Date;

@Getter
@Setter
@Entity
@Table(name = "forum_comment")
public class ForumComment {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer commentId;

    @Size(max = 1000)
    private String content;

    @ManyToOne
    @JoinColumn(name = "postId")
    private ForumPost post;

    @ManyToOne
    @JoinColumn(name = "authorId")
    private User author;

    private Date createTime;
    
    private Date updateTime;
    
    private Integer status = 1; // 1:正常 0:删除
    
    @Size(max = 50)
    private String category;
}